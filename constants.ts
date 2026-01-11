
import { Driver } from './types';

export const F1_DRIVERS: Driver[] = [
  { id: 'max_verstappen', name: 'Max Verstappen', nationality: 'Dutch', currentTeam: 'Red Bull Racing' },
  { id: 'lewis_hamilton', name: 'Lewis Hamilton', nationality: 'British', currentTeam: 'Mercedes' },
  { id: 'charles_leclerc', name: 'Charles Leclerc', nationality: 'Monegasque', currentTeam: 'Ferrari' },
  { id: 'lando_norris', name: 'Lando Norris', nationality: 'British', currentTeam: 'McLaren' },
  { id: 'fernando_alonso', name: 'Fernando Alonso', nationality: 'Spanish', currentTeam: 'Aston Martin' },
  { id: 'george_russell', name: 'George Russell', nationality: 'British', currentTeam: 'Mercedes' },
  { id: 'oscar_piastri', name: 'Oscar Piastri', nationality: 'Australian', currentTeam: 'McLaren' },
  { id: 'sergio_perez', name: 'Sergio Perez', nationality: 'Mexican', currentTeam: 'Red Bull Racing' },
  { id: 'carlos_sainz', name: 'Carlos Sainz', nationality: 'Spanish', currentTeam: 'Ferrari' },
  { id: 'sebastian_vettel', name: 'Sebastian Vettel', nationality: 'German' },
  { id: 'michael_schumacher', name: 'Michael Schumacher', nationality: 'German' },
  { id: 'ayrton_senna', name: 'Ayrton Senna', nationality: 'Brazilian' },
];

export const METRICS = [
  { value: 'points', label: 'Points' },
  { value: 'wins', label: 'Race Wins' },
  { value: 'podiums', label: 'Podiums' },
] as const;
