// Project a twisted ring of elliptical fins, then regroup their vertices into portfolio stacks.
const tau = Math.PI * 2
const {sin, cos} = Math
const count = 96
const perimeter = Array.from({length: 48}, (_, i) => [cos(i*tau/48), sin(i*tau/48)])
export function renderForm(ctx: CanvasRenderingContext2D, progress: number, x: number, y: number, variant: number, mobile: boolean) {
  const size = ctx.canvas.width
  ctx.clearRect(0,0,size,size)
  const p = progress * progress * (3 - 2 * progress)
  const yaw = x * .35 + variant * .58 + p * .85
  const tilt = .63 + y * .28
  const fins = Array.from({length: count}, (_,i) => {
    const t = tau*i/count
    const angle = t + yaw
    const twist = t * 1.5 + .45 + variant * .5
    const radius = 282 + 34*cos(3*t)
    const z = 95*sin(3*t)
    const depth = radius*sin(angle)*sin(tilt) + z*cos(tilt)
    return {angle,twist,radius,z,i,depth:depth*(1-p)+p*i*5}
  }).sort((a,b) => a.depth-b.depth)
  ctx.save()
  ctx.scale(size/1100,size/1100)
  ctx.translate(550,550)
  for (const {angle,twist,radius,z,i} of fins) {
    const group = Math.floor(i/32)-1
    const offset = i%32-16
    const band = mobile ? 108 : 152
    function point(u:number,v:number) {
      const r = radius + 208*u*cos(twist) - 88*v*sin(twist)
      const h = z + 208*u*sin(twist) + 88*v*cos(twist)
      const a = r*cos(angle)
      const b = r*sin(angle)*cos(tilt) - h*sin(tilt)
      const scale = 1480/(1480-r*sin(angle)*sin(tilt)-h*cos(tilt))
      const left = (a*.86+b*.51)*scale
      const top = (b*.86-a*.51)*scale
      return [(1-p)*left + p*(u*420+offset*3), (1-p)*top+p*(group*band*2+offset*3+v*65-u*34)]
    }
    const [a,b]=point(-1,0)
    const [c,d]=point(1,0)
    const g=ctx.createLinearGradient(a,b,c,d)
    const light = .52 + .23*sin(angle*2+variant)
    g.addColorStop(0,'#ffbc86')
    g.addColorStop(.14,'#fe4f19')
    g.addColorStop(light,'#670515')
    g.addColorStop(light+.1,'#370722')
    g.addColorStop(.88,'#f4310b')
    g.addColorStop(1,'#ff9660')
    ctx.beginPath()
    for (const [u,v] of perimeter) {
      const [px,py]=point(u,v)
      ctx.lineTo(px,py)
    }
    ctx.closePath()
    ctx.fillStyle=g
    ctx.fill()
    ctx.lineWidth=1.35
    ctx.strokeStyle='#ff966a'
    ctx.stroke()
  }
  ctx.restore()
}
