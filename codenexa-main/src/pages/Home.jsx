import { Link } from 'react-router-dom'
import Card from '../components/Card.jsx'
import { homeData as d } from './homeData.js'
export default function Home(){
  return (<>
  <section className="hero"><div className="container">
    <div className="tag">{d.tagline}</div>
    <h1>Don't just learn to code. Play to become a coder.</h1>
    <p className="sub">Master Python through missions, challenges and exciting rewards.</p>
    <div className="cta"><Link className="btn btn-primary" to="/register">Start Learning</Link><Link className="btn" to="/roadmap">Explore Roadmap</Link><Link className="btn" to="/compiler">Python Compiler</Link></div>
    <pre className="code" aria-label="Python example"><span className="o"># Mission 1</span>{'\n'}<span className="k">print</span>(<span className="s">"Hello, CodeNexa! -- Build By CHEKODHI --"</span>){'\n'}<span className="o">&gt;&gt; Hello, CodeNexa!  +50 XP</span></pre>
  </div></section>
  <section className="section"><div className="container">
    <h2>One course. 45 days. Zero to Python.</h2>
    <p className="lead">A structured path for beginners, from your first print() to a final project.</p>
    <div className="phases">{d.phases.map(p=><div className="card phase" key={p.name}><b>{p.days}</b>{p.name}<br/><small>{p.sub}</small></div>)}</div>
  </div></section>
  <section className="section"><div className="container">
    <h2>Learning that feels like a game</h2><p className="lead">Every lesson is a mission with rewards for showing up and improving.</p>
    <div className="grid">{d.features.map(f=><Card key={f.title} icon={f.icon} title={f.title}>{f.text}</Card>)}</div>
  </div></section>
  <section className="section"><div className="container">
    <h2>Earn achievements</h2><p className="lead">Collect badges as you build your streak and finish milestones.</p>
    <div className="badges">{d.badges.map(b=><div className="card badge" key={b.name}><div className="ic">{b.icon}</div><h3>{b.name}</h3></div>)}</div>
  </div></section></>)
}
