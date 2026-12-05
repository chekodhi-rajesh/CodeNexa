import { Outlet } from 'react-router-dom'
import Navbar from './Navbar.jsx'
import Footer from './Footer.jsx'
import AlarmRunner from './AlarmRunner.jsx'
import AskNexaChatbot from './nexabot/AskNexaChatbot.jsx'
export default function Layout(){ return (<><Navbar/><AlarmRunner/><main><Outlet/></main><Footer/><AskNexaChatbot/></>) }
