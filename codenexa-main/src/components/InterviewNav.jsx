import { NavLink } from 'react-router-dom'
const tabs = [['/interview', 'Question Bank', true], ['/interview/mock', 'Mock Interview', false], ['/interview/coding', 'Coding Round', false]]
export default function InterviewNav() {
  return (<nav className="tabs" aria-label="Interview sections">{tabs.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => 'tab' + (isActive ? ' on' : '')}>{label}</NavLink>)}</nav>)
}
