import { Scramble } from "./scramble";
export function Stub({ title }: { title: string }) {
  return <section className="stub"><h1><Scramble text={title} delay={150} /></h1></section>;
}
