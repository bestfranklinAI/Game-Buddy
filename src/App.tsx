import { Garden } from './garden/Garden'

export default function App() {
  const query = new URLSearchParams(location.search)
  return <Garden cameraHub={query.has('camera') || query.has('classic')} />
}
