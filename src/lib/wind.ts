// Grainy, wind-like colour fields drawn with a small WebGL shader.

type Field = [number, number, number][];
export type Painter = (time: number, seed: number, field: Field) => void;

const VERTEX = "attribute vec2 p;void main(){gl_Position=vec4(p,0,1);}";
const FRAGMENT = `precision highp float;
uniform vec2 size; uniform float time, seed; uniform vec3 dark, mid, light;
float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
}
void main(){
  vec2 u=gl_FragCoord.xy/size; u.x*=max(size.x/size.y,.8);
  float k=seed*7.3;
  vec2 q=vec2(u.x*.9+u.y*.35-time*.05,u.y*1.7-u.x*.3)+k;
  float a=noise(q+noise(q*1.1+time*.03)*1.8);
  float b=noise(vec2(q.x*.7,q.y*1.5)+a*1.6+k);
  vec3 c=mix(dark,mid,smoothstep(.28,.72,a));
  c=mix(c,light,smoothstep(.55,.95,b*.75+a*.35));
  c=mix(c,dark,smoothstep(.62,.05,b)*.65);
  c+=(hash(gl_FragCoord.xy+fract(time))-.5)*.11;
  gl_FragColor=vec4(c,1);
}`;

/** Returns null when WebGL is not available; callers keep their CSS gradient. */
export function createPainter(canvas: HTMLCanvasElement): Painter | null {
  const gl = canvas.getContext("webgl", { antialias: false, preserveDrawingBuffer: true });
  const program = gl?.createProgram();
  if (!gl || !program) return null;

  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  // One triangle that covers the whole canvas.
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, "p");
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const at = (name: string) => gl.getUniformLocation(program, name);
  const [size, time, seed] = [at("size"), at("time"), at("seed")];
  const tones = [at("dark"), at("mid"), at("light")];

  return (t, s, field) => {
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(size, canvas.width, canvas.height);
    gl.uniform1f(time, t);
    gl.uniform1f(seed, s);
    tones.forEach((tone, i) => gl.uniform3fv(tone, field[i]));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
}

// Browsers limit live WebGL contexts, so still artworks share a single one.
let studio: { canvas: HTMLCanvasElement; paint: Painter | null } | null = null;

export function drawStill(target: HTMLCanvasElement, seed: number, field: Field): void {
  if (!studio) {
    const canvas = document.createElement("canvas");
    studio = { canvas, paint: createPainter(canvas) };
  }
  if (!studio.paint) return;
  studio.canvas.width = target.width;
  studio.canvas.height = target.height;
  studio.paint(0, seed, field);
  target.getContext("2d")?.drawImage(studio.canvas, 0, 0);
}
