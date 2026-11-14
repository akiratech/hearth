/** Labels recorded on a device. Nothing here is connected in the demo. */
export const SOURCE_OPTIONS = [
  { id: 'This demo', label: 'This demo' },
  { id: 'Ecobee', label: 'Ecobee' },
  { id: 'Nest', label: 'Nest' },
  { id: 'HomeKit', label: 'HomeKit' },
  { id: 'Matter', label: 'Matter' },
  { id: 'Other', label: 'Other' },
];

/** Unimplemented research, not supported integrations. */
export const SOURCE_REQUIREMENTS = [
 {name:'HomeKit',how:'A native Apple-platform integration requires compatibility, permissions and local-first architecture research.',detail:'This web demo cannot read HomePods or HomeKit. No working bridge is provided.'},
 {name:'Ecobee and Nest',how:'Developer access, supported models, permission requirements and sensor availability must be verified before implementation.',detail:'No accounts or developer credentials are connected.'},
 {name:'Matter and other brands',how:'Requires model-specific capabilities and local controller compatibility research.',detail:'Device labels are descriptive only. Nothing is monitored or controlled.'},
];
