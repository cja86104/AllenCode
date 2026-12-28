"""Build with Blender -b --factory-startup -P tools/blender/showroom.py.
Repack edited boxes with -b tools/blender/Showroom.blend -P tools/blender/showroom.py -- --export.
Z up, front at negative Y. Tilt around local Y before yaw around Z.
"""
import bpy
import json
import sys
from math import pi, sin, cos, tan, atan2, hypot
from pathlib import Path

root = Path(__file__).resolve().parent

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed = bpy.context.object
    mesh = seed.data
    bpy.data.objects.remove(seed, do_unlink=True)
    for name, rgb in [('Slate','203044'),('Titanium','a7c2cf'),('Ember','ff7620'),
                      ('Light','cef5ff'),('Sky','355777'),('Brass','ae6931'),('Porcelain','ebf3fe')]:
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple((v/255)**2.2 for v in bytes.fromhex(rgb))+(1,)
        mesh.materials.append(mat)

    def group(name):
        coll=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(coll)
        return coll

    def box(x,y,z,w,d,h,m=0,yaw=0,tilt=0):
        obj=bpy.data.objects.new(mesh.materials[m].name,mesh)
        room.objects.link(obj)
        obj.location=(offset+x,y,z)
        obj.scale=(w,d,h)
        obj.rotation_euler=(0,tilt,yaw)
        obj.material_slots[0].link='OBJECT'
        obj.material_slots[0].material=mesh.materials[m]

    def stroke(x,z,u,v,y,w,d,m):
        box((x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.006,d,w,m,0,-atan2(v-z,u-x))

    def ring(r,z,w,h,m,n=32):
        for i in range(n):
            a=2*pi*i/n
            box(r*sin(a),-r*cos(a),z,2*r*tan(pi/n)+.002,w,h,m,a)

    room=group('Panorama')
    offset=0
    box(12,6,3.6,96,.1,7.2,4)
    box(12,0,7.25,94,20,.2)
    for i in range(-9,19):
        x=i*3-1.5
        box(x,5.7,3.6,.105,.2,7.2)
        box(x,0,7,.16,14,.32)
        box(x,0,6.82,.045,14,.018,3)
        if i%3==0:
            box(x,3.8,3.5,.46,.46,7)
            box(x,3.56,3.5,.028,.025,7,2)
    for z in (.12,1.12,5.6,6.95):
        box(12,5.6,z,92,.14,.075)
    for y in (3.3,-3.3):
        box(12,y,.012,88,.034,.024,2)
        box(12,y,6.58,88,.09,.06,2)

    for i,name in enumerate(['My Teachers Toolbox','UnderFire AI','Founders Helm','Crew Advisors']):
        room=group(name)
        offset=9*i
        for r,z,w,h,m in [(2,.15,.45,.3,0),(2.18,.32,.05,.045,2),(1.96,.42,.35,.14,1),
                          (1.87,.57,.34,.17,0),(1.94,.67,.08,.026,3),(2.36,6.38,.18,.22,0),(2.36,6.25,.09,.045,3)]:
            ring(r,z,w,h,m)
        box(0,0,.34,2.92,2.92,.68)
        if i==0:
            # Open folio, fanned leaves and fine engraved lines.
            box(0,0,1.04,.22,.55,.77,5)
            for side in (-1,1):
                for j in range(8):
                    top=2.04+j*.195
                    end=side*(1.94-j*.103)
                    stroke(0,1.37,end,top,0,.062,2.13,5 if j==0 else 6)
                    stroke(0,1.37,end,top,-1.08,.025,.035,2 if j in (0,7) else 1)
                for k in range(6):
                    stroke(side*.21,1.65,side*1.09,3.07,-.79+.3*k,.025,.06,5)
        if i==1:
            # Interview desk, opposing seats and a connected question/answer sculpture.
            box(0,0,1.87,1.47,1.68,.14,1)
            box(0,-.85,1.86,1.48,.04,.045,2)
            box(0,0,1.23,.26,.88,1.12,0)
            box(0,0,.73,1.12,1.18,.12,1)
            box(.25,-.28,1.96,.55,.74,.035,6,.16)
            for side in (-1,1):
                x=side*1.29
                box(x,0,.73,.77,.88,.1,1)
                box(x,0,1.04,.13,.15,.61,1)
                box(x,0,1.4,.88,1.07,.16,5)
                box(x,0,1.5,.87,1.04,.1,0)
                box(side*1.7,0,1.99,.16,1.07,1.24,1,0,side*.1)
                box(side*1.76,0,2.6,.17,1.07,.045,2)
                for y in (-.48,.48):
                    box(x,y,1.68,.09,.07,.36,1)
                    box(x+side*.1,y,1.86,.63,.1,.08,5)
            box(0,.71,2.52,.085,.09,1.32,1)
            for side in (-1,1):
                x=side*.79
                z=3.56-side*.21
                m=2 if side<0 else 3
                box(x,.7,z,1.59,.17,1.18,0)
                for dz in (-.56,.56):
                    box(x,.59,z+dz,1.57,.07,.065,m)
                for dx in (-.755,.755):
                    box(x+dx,.59,z,.065,.07,1.16,m)
                stroke(x,z-.56,x+side*.34,z-.86,.6,.09,.1,m)
                if side<0:
                    pts=[(-.22,.14),(-.22,.29),(.19,.29),(.19,.06),(0,-.04),(0,-.15)]
                    for (a,b),(c,d) in zip(pts,pts[1:]):
                        stroke(x+a,z+b,x+c,z+d,.56,.086,.12,m)
                    box(x,.56,z-.32,.11,.1,.11,m)
                else:
                    for dx in (-.34,0,.34):
                        box(x+dx,.56,z,.15,.12,.15,m)
        if i==2:
            # One connected honeycomb, ordered like the ten modules in the catalog.
            box(0,.12,1.01,.26,.19,.48,1)
            box(0,0,.77,1.98,.8,.17,5)
            for index,(col,row) in enumerate([(c,r) for r in (1,0,-1) for c in range(3 if r else 4)]):
                x=(col-(1 if row else 1.5))*1.02
                z=2.63+row*.884
                m=2 if index%2==0 else 3
                for j in range(6):
                    a=pi*j/3
                    stroke(x+.58*sin(a),z+.58*cos(a),x+.58*sin(a+pi/3),z+.58*cos(a+pi/3),0,.058,.38,5)
                def line(a,b,c,d):
                    stroke(x+a,z+b,x+c,z+d,-.125,.062,.125,m)
                def path(*pts):
                    for u,v in zip(pts,pts[1:]):
                        line(*u,*v)
                def square(cx,cz,r):
                    path((cx-r,cz-r),(cx+r,cz-r),(cx+r,cz+r),(cx-r,cz+r),(cx-r,cz-r))
                if index==0:  # Contacts
                    square(0,.13,.098)
                    path((-.21,-.23),(-.21,-.13),(0,-.04),(.21,-.13),(.21,-.23))
                elif index==1:  # Page builder
                    square(0,0,.22)
                    line(-.22,.08,.22,.08)
                    line(-.055,.08,-.055,-.22)
                elif index==2:  # Content
                    for j in range(3):
                        line(-.21,.16-j*.16,.08 if j==2 else .21,.16-j*.16)
                elif index==3:  # Invoices
                    path((.16,.18),(-.14,.18),(-.14,0),(.14,0),(.14,-.18),(-.16,-.18))
                    line(0,.27,0,-.27)
                elif index==4:  # Projects
                    path((-.22,0),(-.065,-.16),(.23,.19))
                elif index==5:  # Code
                    for t in (-1,1):
                        path((t*.09,-.16),(t*.26,0),(t*.09,.16))
                elif index==6:  # Advisor
                    for t in (-1,1):
                        path((0,.27),(.08*t,.07),(.23*t,0),(.08*t,-.07),(0,-.27))
                elif index==7:  # Analytics
                    for j in range(3):
                        line(-.17+j*.17,-.2,-.17+j*.17,-.03+j*.13)
                elif index==8:  # Automation
                    path((.06,.26),(-.16,-.02),(.14,.02),(-.06,-.26))
                else:  # Feedback
                    path((-.21,.17),(.21,.17),(.21,-.1),(0,-.1),(-.13,-.23),(-.13,-.1),(-.21,-.1),(-.21,.17))
        if i==3:
            ring(1.03,1.92,.65,.18,1)
            ring(1.33,1.89,.055,.056,2)
            ring(.56,1.3,.17,1.2,0)
            # The back row rises above the table so all seven faces read from the aisle.
            roles=['Sales','Marketing','Mergers','Finance','Operations','Copy','PR']
            for j,role in enumerate(roles):
                a=(j+.5)*2*pi/7+.19
                x,y=sin(a),-cos(a)
                height=[2.94,3.43,4.05,4.31,4.05,3.43,2.94][j]
                shell=[6,5,1,6,5,6,1][j]
                lamp=2 if j%2 else 3
                box(1.65*x,1.65*y,1.21,.17,.21,1,1,a)
                box(1.65*x,1.65*y,1.68,.87,.61,.14,5,a)
                box(1.88*x,1.88*y,1.94,.82,.13,.42,0,a)
                box(1.88*x,1.88*y,2.16,.84,.14,.045,2,a)
                # Articulated busts turn slightly toward the middle of the group.
                yaw=.19-.48*sin(a-.19)
                def part(u,v,z,w,d,h,m,angle=0):
                    box(1.65*x+u*cos(yaw)-v*sin(yaw),1.65*y+u*sin(yaw)+v*cos(yaw),
                        height+z,w,d,h,m,yaw,angle)
                box(1.65*x,1.65*y,(height+1.23)/2,.24,.26,height-2.14,1,yaw)
                part(0,0,-.64,.48,.35,.38,0)
                part(0,0,-.56,.76,.34,.16,shell)
                part(0,-.19,-.63,.18,.04,.06,lamp)
                part(0,0,-.38,.17,.2,.25,1)
                w=[.59,.54,.66,.65,.53,.59,.56][j]
                part(0,0,0,w,.44,.5,shell)
                part(0,-.23,0,w-.045,.065,.29,0)
                part(0,-.02,-.27,.36,.33,.065,1)
                if role=='Finance':
                    for k in range(5):
                        h=.06+.038*k
                        part(.09*(k-2),-.27,h/2-.1,.052,.04,h,2)
                elif role=='Mergers':
                    for side in (-1,1):
                        part(side*.13,-.27,0,.19,.035,.067,lamp,side*.42)
                        part(side*.22,0,.27,.12,.27,.095,5)
                else:
                    for side in (-1,1):
                        part(side*.114,-.27,.01,.087,.046,.115,lamp)
                if role=='Sales':
                    for side in (-1,1):
                        part(side*.32,0,0,.09,.31,.3,5)
                    part(0,0,.27,.67,.16,.08,5)
                    part(.23,-.24,-.16,.064,.33,.05,1)
                    part(.15,-.41,-.16,.18,.06,.069,2)
                elif role=='Marketing':
                    for k in range(5):
                        part(.09*(k-2),0,.255,.045,.18,.48-.08*abs(k-2),2)
                elif role=='Operations':
                    for side in (-1,1):
                        part(side*.31,0,.02,.1,.28,.18,1)
                        part(side*.31,-.15,.02,.06,.035,.085,3)
                    part(0,0,.27,.38,.39,.083,1)
                elif role=='Copy':
                    part(0,-.25,.19,.64,.28,.064,5)
                    part(.225,.02,.36,.05,.067,.42,2,.35)
                elif role=='PR':
                    for side in (-1,1):
                        part(side*.23,0,.33,.032,.05,.24,1,side*.35)
                        part(side*.27,0,.46,.081,.081,.081,3)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'Showroom.blend'),compress=True)

if '--export' not in sys.argv:
    build()
# Store like attributes together for compression, retaining five decimal places.
rows=[]
for obj in bpy.context.scene.objects:
    if obj.type=='MESH':
        material=obj.data.materials.find(obj.material_slots[0].material.name)
        values=[*obj.location,*obj.scale,obj.rotation_euler.z,material,obj.rotation_euler.y]
        rows.append([round(round(v,5)*100000) for v in values])
data=list(zip(*rows))
(root/'showroom.json').write_text(json.dumps(data,separators=(',',':')))
