/* eslint-disable react/prop-types */
import Button from '../../ui/Button.jsx'

export default function UserRowActions({ user, onView, onBlockToggle }) {
  const blocked = user.status === 'blocked'
  return (
    <div className="flex items-center gap-1.5">
      <Button variant="ghost" size="sm" onClick={() => onView(user)}>View</Button>
      <Button variant={blocked ? 'outline' : 'danger'} size="sm" onClick={() => onBlockToggle(user)}>
        {blocked ? 'Unblock' : 'Block'}
      </Button>
    </div>
  )
}
