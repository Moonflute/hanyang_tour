import { drawActor, residents } from '../world/actors.js';
import { prop } from '../leisure/living.js';
import { InkBatch } from '../geometry.js';

// The extra people share the street renderer and its ground correction. Their
// choreography stays separate from the permanent residents' route planner.
export function ensemble(painting, world) {
  const stage = { stop: world.stop, elevation: world.elevation, figures: [] };
  const pieces = [];
  const hold = () => {};
  function person(art, x, z, yaw = 0, job, variant = 0, scale = 1, features) {
    const actor = {
      kind: 'extra',
      x,
      z,
      heading: yaw,
      job,
      art,
      variant,
      scale,
      features: features ?? (stage.figures.length % 6) + 1
    };
    drawActor({ painting, town: stage, figures: stage.figures }, actor);
    const f = stage.figures.at(-1);
    f.mesh.userData.living = hold;
    f.mesh.userData.extra = true;
    pieces.push(f.mesh);
    return f;
  }
  function object(b, x = 0, z = 0, y = 0, shadow = false) {
    const mesh = prop(painting, b, hold, shadow);
    mesh.position.set(x, y, z);
    pieces.push(mesh);
    return mesh;
  }
  function walk(f, x, z, heading, steps = 0, effort = 0) {
    f.actor.x = f.mesh.position.x = x;
    f.actor.z = f.mesh.position.z = z;
    f.yaw = heading;
    f.gait = steps;
    f.walk = effort;
  }
  function update(player, state) {
    residents(stage, player, state, 0, true);
    for (const f of stage.figures) {
      const { x, z } = f.actor;
      const d = (x - player.x) ** 2 + (z - player.z) ** 2;
      f.mesh.visible = d > 0.122 && d < 35 * 35;
    }
  }
  function dispose() {
    for (const m of pieces) {
      painting.scene.remove(m);
      if (m.userData.baseMesh && m.geometry !== m.userData.baseMesh) m.userData.baseMesh.dispose();
      m.geometry.dispose();
    }
    pieces.length = stage.figures.length = 0;
  }
  function shade(x, z, w, d) {
    const b = new InkBatch();
    b.flat(0, 0, 0, w, d, '342a22', 'shade', 0.54);
    return object(b, x, z, world.elevation({ x, z }) + 0.029, true);
  }
  return { person, object, walk, update, dispose, shade, pieces, stage };
}
