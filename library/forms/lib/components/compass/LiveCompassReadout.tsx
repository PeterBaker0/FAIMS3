// SPDX-License-Identifier: Apache-2.0

import {Box, Typography} from '@mui/material';
import type {CompassReference} from '../maps/heading';
import type {DeviceHeadingStatus} from '../../hooks/useDeviceHeading';
import {formatBearingWithCardinal, roundBearing} from './bearingUtils';
import {CompassDial} from './CompassDial';

export interface LiveCompassReadoutProps {
  headingDeg: number | null;
  reference: CompassReference | null;
  status: DeviceHeadingStatus;
  permissionPending?: boolean;
  precision: number;
  dialSize?: number;
  showReadout?: boolean;
}

/**
 * Shared live compass dial, numeric readout and north-reference label.
 * Used by TakeBearing capture and the Compass widget so they stay identical.
 */
export const LiveCompassReadout = ({
  headingDeg,
  reference,
  status,
  permissionPending = false,
  precision,
  dialSize = 152,
  showReadout = true,
}: LiveCompassReadoutProps) => {
  const roundedLiveHeading =
    headingDeg !== null ? roundBearing(headingDeg, precision) : null;
  const referenceLabel =
    reference === 'true'
      ? 'True North'
      : reference === 'magnetic'
        ? 'Magnetic North'
        : null;

  return (
    <>
      <CompassDial bearingDeg={headingDeg} size={dialSize} animated />
      {showReadout && (
        <Box sx={{textAlign: 'center'}}>
          {roundedLiveHeading !== null ? (
            <>
              <Typography
                variant="h5"
                component="div"
                sx={{fontWeight: 700, fontVariantNumeric: 'tabular-nums'}}
                data-testid="live-bearing-readout"
              >
                {formatBearingWithCardinal(roundedLiveHeading, precision)}
              </Typography>
              {referenceLabel && (
                <Typography variant="caption" color="text.secondary">
                  {referenceLabel}
                </Typography>
              )}
            </>
          ) : (
            <Typography variant="body2" color="text.secondary">
              {permissionPending || status === 'starting'
                ? 'Starting compass…'
                : 'Listening for compass bearing…'}
            </Typography>
          )}
        </Box>
      )}
    </>
  );
};
