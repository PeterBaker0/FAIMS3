// SPDX-License-Identifier: Apache-2.0

/**
 * Sensor hooks widgets may use. Re-exported so widget authors import from the
 * widget API rather than reaching into internal hook modules.
 */

export {
  useDeviceHeading,
  type DeviceHeading,
  type DeviceHeadingStatus,
} from '../hooks/useDeviceHeading';
export {useCurrentLocation, getCoordinates} from '../hooks/useLocation';
export {hasWebCompassPermissionPrompt} from '../components/maps/webHeading';
export {requestWebCompassPermission} from '../hooks/useCompassAvailability';
