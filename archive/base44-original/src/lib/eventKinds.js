import {
  AppWindow,
  DoorOpen,
  Fan,
  Sparkles,
  Thermometer,
  Wind,
} from 'lucide-react';

export const EVENT_KINDS = [
  { id: 'window', label: 'Window', icon: AppWindow, hint: 'Opened or closed a window' },
  { id: 'door', label: 'Door', icon: DoorOpen, hint: 'Opened or closed a door' },
  { id: 'fan', label: 'Fan', icon: Fan, hint: 'Turned a fan or vent on or off' },
  { id: 'hvac', label: 'HVAC', icon: Thermometer, hint: 'Changed heating or cooling' },
  { id: 'purifier', label: 'Purifier', icon: Wind, hint: 'Changed an air purifier' },
  { id: 'other', label: 'Other', icon: Sparkles, hint: 'Anything else you noticed' },
];

export function eventIcon(kind) {
  return (EVENT_KINDS.find((item) => item.id === kind) || EVENT_KINDS[EVENT_KINDS.length - 1]).icon;
}

export function eventKindLabel(kind) {
  return (EVENT_KINDS.find((item) => item.id === kind) || EVENT_KINDS[EVENT_KINDS.length - 1]).label;
}