import { Link } from 'react-router-dom'
export default function Stub({ title }){
  return <div className="page-stub"><h1>{title}</h1><p>This page is built in a later phase.</p><Link className="btn" to="/">Back to home</Link></div>
}
