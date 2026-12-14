import gasStationLogo from './gas-station.svg';

export function GasStationIcon({ className = 'w-12 h-12' }: { className?: string }) {
  return <img className={className} src={gasStationLogo} alt="" />;
}
