import logoImage from '../../assets/logo.jpeg'

export default function Logo({ size = 190, className = '' }) {
  return (
    <img
      src={logoImage}
      alt="StoresReviewer"
      width={size}
      className={`mix-blend-multiply object-contain ${className}`}
    />
  )
}
