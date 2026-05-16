import { useParams } from 'react-router-dom'

export default function RacePage() {
  const { code } = useParams()
  return <div>Race: {code}</div>
}
