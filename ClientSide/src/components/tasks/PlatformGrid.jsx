/* eslint-disable react/prop-types */
import PlatformCard from './PlatformCard.jsx'

export default function PlatformGrid({ platforms, currentPackage, hasActivePackage }) {
  return <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">{platforms.map((platform) => <PlatformCard key={platform.id} platform={platform} currentPackage={currentPackage} hasActivePackage={hasActivePackage} />)}</div>
}
