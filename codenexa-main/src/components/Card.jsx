export default function Card({ icon, title, children, className='' }){
  return <div className={`card ${className}`}>{icon && <div style={{fontSize:'1.6rem',marginBottom:8}}>{icon}</div>}<h3>{title}</h3><p>{children}</p></div>
}
