import { useParams, Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeft } from 'lucide-react'
import taskApi from '../../api/task.api.js'
import QueryState from '../../components/common/QueryState.jsx'
import StatusBadge from '../../components/common/StatusBadge.jsx'
import Button from '../../components/ui/Button.jsx'
import ImageUpload from '../../components/common/ImageUpload.jsx'
import { formatCurrency } from '../../utils/formatCurrency.js'
import { useState } from 'react'
import toast from 'react-hot-toast'

export default function TaskDetail() {
  const { id } = useParams()
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ['task', id],
    queryFn: () => taskApi.get(id),
  })
  const [upload, setUpload] = useState(null)

  const onSubmit = async () => {
    if (!upload) {
      toast.error('Please upload a screenshot')
      return
    }
    toast.success('Task submitted (mock)')
  }

  return (
    <div className="mx-auto max-w-2xl">
      <Link to="/tasks" className="mb-3 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-primary-700">
        <ArrowLeft size={16} /> Back to tasks
      </Link>
      <h1 className="text-2xl font-semibold text-neutral-800">Task detail</h1>
      <div className="mt-4">
        <QueryState
          isLoading={isLoading}
          isError={isError}
          error={error}
          isEmpty={!data}
          emptyTitle="Task not found"
        >
          <div className="rounded-lg border border-neutral-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-neutral-800">{data.title}</h2>
              <StatusBadge status={data.status} />
            </div>
            <p className="mt-2 text-sm text-neutral-600">{data.description}</p>
            <div className="mt-3 text-sm text-neutral-700">
              Reward: <span className="font-medium text-primary-700">{formatCurrency(data.reward)}</span>
            </div>
            <div className="mt-4">
              <ImageUpload label="Review screenshot" onChange={setUpload} />
            </div>
            <div className="mt-4">
              <Button onClick={onSubmit}>Submit task</Button>
            </div>
          </div>
        </QueryState>
      </div>
    </div>
  )
}
