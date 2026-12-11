import { Link } from 'react-router-dom'
import Logo from '../components/Logo'

export default function NotFound({ what = 'page' }: { what?: string }) {
  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center">
      <Logo className="mx-auto h-12 w-12 text-slate-400" />
      <h1 className="mt-4 text-2xl font-semibold text-forest">We couldn't find that {what}</h1>
      <p className="mt-2 text-slate-600">
        It may have been removed from this browser's demo store, or the link is wrong.
        {what === 'tree' && ' Trees added in the dashboard only exist on the device where they were created.'}
      </p>
      <Link to="/" className="mt-6 inline-block font-semibold text-leaf hover:underline">
        Go to the home page
      </Link>
    </div>
  )
}
