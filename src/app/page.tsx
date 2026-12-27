import { Bell } from "@/components/bell";
import { Bill } from "@/components/bill";
import { Desktop } from "@/components/desktop";
import { Hero } from "@/components/hero";
import { Lines } from "@/components/lines";
import { Nav } from "@/components/nav";
import { Footer, Order } from "@/components/order";
import { Questions } from "@/components/questions";
import { Stage } from "@/components/stage";
import { ThirtyTwo } from "@/components/thirty-two";
import { Toppings } from "@/components/toppings";

export default function PattieLanding() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <Lines />
        <Toppings />
        <Bell />
        <Desktop />
        <ThirtyTwo />
        <Bill />
        <Questions />
        <Order />
      </main>
      <Footer />
      <Stage />
    </>
  );
}
