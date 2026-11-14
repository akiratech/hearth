/** Labels recorded on a device. Nothing here is connected in the demo. */
export const SOURCE_OPTIONS = [
  { id: 'This demo', label: 'This demo' },
  { id: 'Ecobee', label: 'Ecobee' },
  { id: 'Nest', label: 'Nest' },
  { id: 'HomeKit', label: 'HomeKit' },
  { id: 'Matter', label: 'Matter' },
  { id: 'Other', label: 'Other' },
];

/** What each external system would actually require to feed this app real numbers. */
export const SOURCE_REQUIREMENTS = [
  {
    name: 'Ecobee thermostats and remote sensors',
    how: 'Ecobee has a cloud developer API. It needs an API key registered for this app and the household signing in to approve access.',
    detail:
      'That gives thermostat readings plus each remote sensor and the room it sits in, which maps closely onto this plan.',
  },
  {
    name: 'Nest thermostats and temperature sensors',
    how: 'Nest is behind Google’s Device Access programme: a developer project, an OAuth client, and permission granted per device by the household.',
    detail: 'Readings arrive from Google’s cloud along with the room or device name.',
  },
  {
    name: 'HomeKit',
    how: 'HomeKit has no cloud API. Data comes from a hub inside the home — an Apple TV, HomePod or a Mac running a bridge.',
    detail:
      'A hosted web app cannot reach HomeKit directly, so a small bridge would have to run at home and push readings out.',
  },
  {
    name: 'Matter sensors',
    how: 'Matter runs on the local network. It needs a Matter controller or hub in the home, and a bridge in front of it for this app to see anything.',
    detail:
      'Covers purifiers, humidifiers, dehumidifiers and fans where the brand exposes them through Matter.',
  },
  {
    name: 'Brand apps for purifiers, humidifiers and fans',
    how: 'Depends on the brand. Some publish a cloud API, others are app-only or Matter/HomeKit only.',
    detail: 'Worth naming the models if you want one of these wired up.',
  },
];