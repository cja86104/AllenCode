"""Blender -b --factory-startup -P tools/blender/studio.py
Repack from DesignStudio.blend with -P tools/blender/studio.py -- --export.
The miniatures stand in separate bays along X, with a shared desk at the origin.
"""
import bpy
import json
import sys
from math import pi, sin, cos, atan2, hypot
from pathlib import Path

root=Path(__file__).resolve().parent
ids=['ignite','copper-thistle','monoline','terminal','gridview','control-panel','studio',
     'atelier','hearth','evergreen','keepsake','vow','gather','folio']

def build():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.mesh.primitive_cube_add(size=1)
    seed=bpy.context.object
    mesh=seed.data
    bpy.data.objects.remove(seed,do_unlink=True)
    for name,rgb in [('Ink','243144'),('Linen','f5dfb7'),('Cedar','b76231'),('Glow','ffad46'),
                     ('Panorama','74688d'),('Sage','4f9580'),('Terra','c74b2c'),('Oak','794428')]:
        mat=bpy.data.materials.new(name)
        mat.diffuse_color=tuple((c/255)**2.2 for c in bytes.fromhex(rgb))+(1,)
        mesh.materials.append(mat)
    def group(name):
        coll=bpy.data.collections.new(name)
        bpy.context.scene.collection.children.link(coll)
        return coll
    def box(x,y,z,w,d,h,m=0,a=0,b=0):
        obj=bpy.data.objects.new(mesh.materials[m].name,mesh)
        room.objects.link(obj)
        obj.location=(x+offset,y,z)
        obj.scale=(w,d,h)
        obj.rotation_euler=(0,b,a)
        obj.material_slots[0].link='OBJECT'
        obj.material_slots[0].material=mesh.materials[m]
    def beam(x,z,u,v,y,w,d,m):
        box((x+u)/2,y,(z+v)/2,hypot(u-x,v-z)+.01,d,w,m,0,-atan2(v-z,u-x))
    def tree(x,y,s):
        box(x,y,.38*s,.11*s,.13*s,.76*s,7)
        for j in range(3):
            r=s*(.64-.14*j)
            box(x,y,s*(.73+j*.31),r,r,.41*s,5,pi/4)
    def cottage(x,y,s,roof):
        box(x,y,.65*s,1.86*s,1.42*s,1.3*s,1)
        for j in range(9):
            box(x,y,(1.34+j*.09)*s,(1.86-.2*j)*s,1.42*s,.095*s,1)
        for side in (-1,1):
            beam(x,2.16*s,x+side*1.13*s,1.21*s,y,.13*s,1.77*s,roof)
            box(x+side*.56*s,y-.72*s,.72*s,.39*s,.04*s,.56*s,0)
            box(x+side*.56*s,y-.75*s,.72*s,.31*s,.03*s,.47*s,3)
        box(x,y-.72*s,.43*s,.38*s,.06*s,.86*s,7)
        box(x-.55*s,y+.18*s,1.82*s,.24*s,.28*s,.9*s,2)
    def tower(x,y,w,h,m,n):
        box(x,y,h/2,w,1.14,h,m)
        for k in range(n):
            z=h*(k+.54)/n
            box(x,y-.58,z,w*.82,.05,h*.48/n,0)
            for j in (-1,0,1):
                box(x+j*w*.26,y-.62,z,w*.15,.04,h*.32/n,3 if (j+k)%3 else 5)
        box(x,y,h+.055,w+.15,1.26,.11,1)
    room=group('Sunset studio')
    offset=0
    box(0,6,2.5,34,.15,12,4)
    for i in range(-6,7):
        box(i*2.4+1.15,5.7,2,.105,.22,11)
    for z in (-.4,3.7,5.8):
        box(0,5.62,z,32,.14,.1)
    for x,z in [(-3.4,3.6),(3.18,4.25),(4.25,3.42)]:
        box(x,1.9,z+2,.034,.034,4,0)
        for j in range(4):
            w=.98-j*.18
            box(x,1.9,z+j*.124,w,w,.13,7,.18)
        box(x,1.9,z-.088,.82,.82,.08,3,.18)
    box(0,0,-.56,17,7.8,.46,7)
    box(0,0,-.28,5.3,4.3,.12,0)
    box(0,0,-.2,5.08,4.08,.04,3)
    box(0,0,-.1,4.96,3.98,.2,1)
    for side in (-1,1):
        for k in range(4):
            box(side*3.63,.5,-.26+k*.135,1.4,1.81,.12,[1,0,2,1][k],.1*k)
    box(3.72,-1.43,.03,.66,.61,.74,7)
    for k in range(6):
        box(3.52+k*.077,-1.42,.68,.066,.064,1.4-.09*(k%3),k+1,0,.085*(k-2))
    for i,name in enumerate(ids):
        room=group(name)
        offset=40+10*i
        if name=='ignite':
            for k in range(6):
                box(0,0,.26+k*.49,1.86-.17*k,1.6-.14*k,.47,0,.12*k)
                box(0,0,.49+k*.49,1.96-.17*k,1.68-.14*k,.078,3,.12*k)
                for j in range(-2,3):
                    box(j*.25,-.85+k*.061,.27+k*.49,.055,.05,.33,1)
            box(0,0,3.25,.08,.08,.66,2)
            for x in (-1.65,1.65): tree(x,.48,.81)
        elif name=='copper-thistle':
            box(0,0,.94,3.4,1.87,1.88,2)
            box(0,0,1.96,3.66,2.1,.18,0)
            box(0,-.96,.76,2.99,.065,1.39,3)
            for j in range(-3,4): box(j*.48,-1,.76,.06,.09,1.45,0)
            for j in range(13):
                box((j-6)*.27,-1.21,1.48,.27,.83,.12,6 if j%2 else 1)
                box((j-6)*.27,-1.61,1.35,.27,.08,.28,6 if j%2 else 1)
            for x in (-1.91,1.91): tree(x,-.9,.68)
        elif name in ('monoline','terminal'):
            heights={'monoline':[.8,2.8,1.2],'terminal':[2.14,1.3,2.14]}[name]
            for j,h in enumerate(heights):
                tower(1.18*(j-1),.36-.56*(j%2),1.02,h,[1,0][i-2],round(h*1.6))
            if name=='terminal': box(0,.38,2.24,3.64,1.16,.2,5)
        elif name=='gridview':
            # An unlabeled trend line and a segmented ring stand for data visualization.
            box(0,0,.095,4.08,1.65,.19,0)
            box(0,0,.21,3.94,1.52,.055,2)
            for j in range(32):
                a=j*pi/16
                b=a+pi/16
                if j in (7,19,31): continue
                beam(-.91+.91*cos(a),1.53+.91*sin(a),
                     -.91+.91*cos(b),1.53+.91*sin(b),.23,.43,.56,
                     3 if j<7 else 5 if j<19 else 6)
            box(-.91,.23,.34,.32,.45,.24,7)
            path=[(-1.85,.46),(-1.02,.87),(-.28,.58),(.36,1.62),(.93,1.34),(1.86,2.77)]
            for (x,z),(u,v) in zip(path,path[1:]):
                beam(x,z,u,v,-.48,.105,.15,0)
                beam(x,z,u,v,-.57,.056,.035,3)
                box(x,-.5,z,.21,.23,.21,2,0,pi/4)
                box(x,-.63,z,.11,.04,.11,1,0,pi/4)
            for x,z in path[3:5]:
                box(x,-.37,(z+.23)/2,.055,.11,z-.23,7)
            beam(1.84,2.74,1.32,2.61,-.48,.13,.17,0)
            beam(1.84,2.74,1.93,2.24,-.48,.13,.17,0)
        elif name=='control-panel':
            # Mechanical meter and three independent faders.
            box(0,0,.15,4.09,1.61,.3,7)
            box(0,0,.32,3.88,1.48,.08,2)
            box(-.82,0,.63,.48,.55,.56,0)
            for j in range(36):
                a=j*pi/18
                b=a+pi/18
                beam(-.82+cos(a),1.77+sin(a),-.82+cos(b),1.77+sin(b),0,.145,.42,0)
                beam(-.82+.88*cos(a),1.77+.88*sin(a),-.82+.88*cos(b),1.77+.88*sin(b),-.16,.09,.12,6 if j<6 else 5)
                if j%2==0 and j<=18:
                    beam(-.82+.62*cos(a),1.77+.62*sin(a),-.82+.79*cos(a),1.77+.79*sin(a),-.17,.05,.15,0)
            for j in range(-10,11):
                box(-.82,0,1.77+j*.091,2*(.94**2-(j*.091)**2)**.5,.19,.096,1)
            beam(-1.01,1.51,-.38,2.4,-.29,.083,.09,6)
            box(-.82,-.37,1.77,.2,.1,.2,0,0,pi/4)
            for j,z in enumerate([1.86,1.01,2.26]):
                x=.64+j*.53
                box(x,0,1.52,.31,.32,2.34,0)
                box(x,-.18,1.52,.054,.055,2.09,1)
                box(x,-.24,z,.44,.25,.32,[5,6,2][j])
                box(x,-.38,z,.34,.04,.046,3)
        elif name=='studio':
            # A vector pen nib and a hinged fan of brand swatches.
            box(-.76,0,.12,1.82,1.08,.24,0)
            box(-.76,0,.4,1.15,.54,.35,7)
            for j in range(23):
                u=j/22
                w=.55+.35*u/.32 if u<.32 else .9*(1-u)/.68
                box(-.76,0,.6+j*.104,max(.06,2*w),.32,.108,2)
            for side in (-1,1):
                beam(-.76+side*.55,.57,-.76+side*.91,1.33,-.18,.07,.09,3)
                beam(-.76+side*.91,1.33,-.76,2.93,-.18,.07,.09,3)
            box(-.76,-.2,.59,1.34,.14,.18,0)
            box(-.76,-.19,2.24,.069,.09,1.24,0)
            box(-.76,-.23,1.61,.31,.14,.31,0,0,pi/4)
            for j in range(4):
                a=-.21+.31*j
                y=.36-.22*j
                def card(t,length,width,m,depth):
                    box(.72+t*sin(a),depth,.31+t*cos(a),width,.08,length,m,0,a)
                card(.88,2.23,.53,1,y)
                for k in range(3):
                    card(1.69-.45*k,.415,.46,[5,3,6,0][(k+j)%4],y-.052)
            box(.72,-.42,.31,.15,.14,.15,7,0,pi/4)
        elif name=='atelier':
            # Campaign artwork on a wooden easel with a pot of brushes.
            for side in (-1,1):
                beam(-.54+side*1.19,.035,-.54+side*.23,3.07,.14,.14,.22,7)
            box(-.54,0,1.67,2.86,.2,1.98,0)
            box(-.54,-.12,1.67,2.65,.069,1.78,1)
            box(-.54,-.11,.66,3.1,.46,.13,2)
            box(-.54,-.085,2.72,.62,.36,.23,7)
            for j in range(-6,7):
                box(-1.21,-.18,2.01+j*.06,2*(.394**2-(j*.06)**2)**.5,.06,.063,6)
            for j in range(32):
                x=-1.81+.081*j
                h=.74+.24*sin(x*3.4)-.21*x
                box(x,-.24,.81+h/2,.083,.088,h,5)
                h=.34+.19*sin(x*3.7+2.3)
                box(x,-.3,.81+h/2,.083,.06,h,0)
            box(1.49,-.55,.54,.68,.66,1.08,5)
            box(1.49,-.55,1.02,.75,.73,.12,0)
            for j in range(3):
                a=(j-1)*.27
                x=1.49+.5*sin(a)
                z=2.42-.31*(j%2)
                beam(x,.9,x+1.21*sin(a),z,-.55,.1,.14,7)
                box(x+1.28*sin(a),-.55,z+.05,.185,.18,.21,2,0,a)
                box(x+1.5*sin(a),-.55,z+.27,.21,.2,.28,[6,3,0][j],0,a)
        elif name=='folio':
            for j in range(3):
                box(0,0,.46+.85*j,3.36,1.44,.82,[0,2,5][j],(j-1)*-.25)
                box(0,0,.88+.85*j,3.65,1.69,.095,1,(j-1)*-.25)
            for side in (-1,1): beam(0,3.49,side*1.74,.04,-1.18,.15,.27,3)
        elif name=='hearth':
            cottage(-.37,.17,1.23,6)
            tree(1.45,-.13,1.34)
            box(-.37,-1.39,.035,.55,1.15,.07,7)
        elif name=='evergreen':
            for j in range(5): tree((j-2)*.85,.55,1.99-abs(j-2)*.54)
            box(0,-.63,.44,1.43,.42,.88,0)
            box(0,-.63,.92,1.61,.5,.1,1)
            for x in (-.56,.56): box(x,-1.06,.21,.19,.2,.42,3)
        elif name=='keepsake':
            cottage(.5,.26,.87,5)
            for j in range(3):
                box(-1.12,-.45,.38+.76*j,.76,.76,.76,[6,2,5][j],.13*j)
                box(-1.12,-.88,.38+.76*j,.29,.08,.29,1,0,pi/4)
        elif name=='vow':
            for side in (-1,1):
                box(side,0,1,.14,.26,2,2)
                tree(side*1.6,.14,.92)
                for j in range(4): box(side*.82,-.38-j*.37,.13,.34,.23,.26,1)
            for j in range(18):
                a=j*pi/18
                b=a+pi/18
                beam(cos(a),2+sin(a),cos(b),2+sin(b),0,.15,.29,5 if j%3 else 6)
            box(0,-.83,.02,.88,2.19,.04,6)
        elif name=='gather':
            for x in (-1.7,1.7): box(x,0,1.25,.11,.14,2.5,7)
            for j in range(13): box((j-6)*.276,0,2.05+.011*(j-6)**2,.2,.21,.22,3 if j%2 else 6)
            box(0,0,.83,2.7,.74,.14,7)
            for side in (-1,1):
                box(side,0,.41,.13,.7,.83,2)
                box(0,side*.74,.45,2.75,.29,.34,2)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.wm.save_as_mainfile(filepath=str(root/'DesignStudio.blend'),compress=True)

if '--export' not in sys.argv:
    build()
rows=[]
for obj in bpy.context.scene.objects:
    if obj.type=='MESH':
        values=[*obj.location,*obj.scale,obj.rotation_euler.z,obj.data.materials.find(obj.material_slots[0].material.name),obj.rotation_euler.y]
        rows.append([round(v*100000) for v in values])
(root/'studio.json').write_text(json.dumps(dict(ids=ids,columns=list(zip(*rows))),separators=(',',':')))
