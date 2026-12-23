// SPDX-License-Identifier: Apache-2.0

import {Alert, Box, Button, Stack, Typography} from '@mui/material';
import {useEffect, useState} from 'react';
import {z} from 'zod';
import {LiveCompassReadout} from '../../../components/compass/LiveCompassReadout';
import {displayHeadingDegrees} from '../../../components/maps/heading';
import {loadLastLocation} from '../../../components/maps/lastKnownLocation';
import {
  requestWebCompassPermission,
  useCompassAvailability,
} from '../../../hooks/useCompassAvailability';
import {useDeviceHeading} from '../../../hooks/useDeviceHeading';
import {hasWebCompassPermissionPrompt} from '../../../components/maps/webHeading';
import {COMPASS_NO_SIGNAL_TIMEOUT_MS} from '../../../fieldRegistry/fields/TakeBearing';
import {defineWidget} from '../../types';

const DIAL_SIZE_PX = {
  small: 96,
  medium: 152,
  large: 220,
} as const;

export const CompassConfigSchema = z.object({
  dialSize: z.enum(['small', 'medium', 'large']).default('medium'),
  showReadout: z.boolean().default(true),
  precision: z.number().int().min(0).max(3).default(0),
  northReference: z.enum(['sensor', 'true']).default('sensor'),
});

export type CompassConfig = z.output<typeof CompassConfigSchema>;

/**
 * Sensor subscription lives in this child so it mounts only while the widget
 * is visible. The widget must not write shared TakeBearing fallback state.
 */
function CompassSensorView({config}: {config: CompassConfig}) {
  const availability = useCompassAvailability();
  const {headingDeg, reference, status} = useDeviceHeading();
  const [needsWebPermission, setNeedsWebPermission] = useState(() =>
    hasWebCompassPermissionPrompt()
  );
  const [timedOut, setTimedOut] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);

  useEffect(() => {
    if (headingDeg !== null) {
      setTimedOut(false);
      return;
    }
    if (status !== 'listening') {
      return;
    }
    const timer = window.setTimeout(() => {
      setTimedOut(true);
    }, COMPASS_NO_SIGNAL_TIMEOUT_MS);
    return () => window.clearTimeout(timer);
  }, [headingDeg, status]);

  if (availability === 'checking' || status === 'starting') {
    return (
      <Typography variant="body2" color="text.secondary">
        Starting compass…
      </Typography>
    );
  }

  if (availability === 'unavailable' || status === 'unavailable') {
    return (
      <Alert severity="warning">This device has no compass hardware.</Alert>
    );
  }

  if (needsWebPermission) {
    return (
      <Button
        variant="contained"
        onClick={() => {
          void requestWebCompassPermission().then(result => {
            if (result === 'denied') {
              setPermissionDenied(true);
            } else {
              setNeedsWebPermission(false);
            }
          });
        }}
      >
        Enable compass
      </Button>
    );
  }

  if (permissionDenied || status === 'permission-denied') {
    return (
      <Stack spacing={1} sx={{alignItems: 'center'}}>
        <Alert severity="warning">Compass permission was denied.</Alert>
        <Button
          variant="outlined"
          onClick={() => {
            setPermissionDenied(false);
            void requestWebCompassPermission().then(result => {
              if (result === 'denied') setPermissionDenied(true);
            });
          }}
        >
          Retry
        </Button>
      </Stack>
    );
  }

  if (timedOut && headingDeg === null) {
    return <Alert severity="info">Waiting for a compass reading…</Alert>;
  }

  let displayHeading = headingDeg;
  let displayReference = reference;
  if (
    config.northReference === 'true' &&
    headingDeg !== null &&
    reference === 'magnetic'
  ) {
    const last = loadLastLocation();
    if (last) {
      displayHeading = displayHeadingDegrees({
        compass: headingDeg,
        gps: null,
        compassReference: 'magnetic',
        longitude: last[0],
        latitude: last[1],
      });
      displayReference = 'true';
    } else {
      displayReference = 'magnetic';
    }
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 1,
      }}
    >
      <LiveCompassReadout
        headingDeg={displayHeading}
        reference={displayReference}
        status={status}
        precision={config.precision}
        dialSize={DIAL_SIZE_PX[config.dialSize]}
        showReadout={config.showReadout}
      />
    </Box>
  );
}

function CompassWidget({
  config,
  isVisible,
}: {
  config: CompassConfig;
  isVisible: boolean;
}) {
  if (!isVisible) {
    return (
      <Typography variant="body2" color="text.secondary">
        Compass paused
      </Typography>
    );
  }
  return <CompassSensorView config={config} />;
}

export const compassWidget = defineWidget({
  namespace: 'faims-widget',
  name: 'Compass',
  displayName: 'Compass',
  description: 'Shows the device orientation in real time',
  order: 18,
  configSchema: CompassConfigSchema,
  defaultConfig: {
    dialSize: 'medium',
    showReadout: true,
    precision: 0,
    northReference: 'sensor',
  },
  settings: [
    {
      kind: 'select',
      key: 'dialSize',
      label: 'Dial size',
      options: [
        {value: 'small', label: 'Small'},
        {value: 'medium', label: 'Medium'},
        {value: 'large', label: 'Large'},
      ],
    },
    {kind: 'boolean', key: 'showReadout', label: 'Show readout'},
    {
      kind: 'number',
      key: 'precision',
      label: 'Precision',
      min: 0,
      max: 3,
      step: 1,
    },
    {
      kind: 'select',
      key: 'northReference',
      label: 'North reference',
      options: [
        {value: 'sensor', label: 'Sensor'},
        {value: 'true', label: 'True north'},
      ],
      helperText:
        'True north needs a recent location. Without one the reading stays magnetic.',
    },
  ],
  component: CompassWidget,
  frame: {
    defaults: {
      height: 'auto',
      showInRecordView: false,
    },
  },
});
