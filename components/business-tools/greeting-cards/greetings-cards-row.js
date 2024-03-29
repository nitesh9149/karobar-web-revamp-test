import { ChevronLeft, ChevronRight } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { scrollTo } from "@/lib/utils";
import { motion, useScroll } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const { HeadingMd } = require("@/components/ui/typography");

function GreetingCardsRow({ title, cards }) {
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);
  const scrollRef = useRef(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });
  useEffect(() => {
    return scrollXProgress.on("change", (latest) => {
      if (latest) {
        setPrevBtnDisabled(false);
      } else {
        setPrevBtnDisabled(true);
      }
    });
  }, [scrollXProgress]);

  useEffect(() => {
    return scrollXProgress.on("change", (latest) => {
      if (latest > 0.99) {
        setNextBtnDisabled(true);
      } else {
        setNextBtnDisabled(false);
      }
    });
  }, [scrollXProgress]);
  return (
    <div>
      <header className="flex items-center justify-between pb-4">
        <HeadingMd>{title}</HeadingMd>
        <div className="flex">
          <IconButton
            onClick={() => scrollTo("left", scrollRef, 400)}
            as={motion.button}
            disabled={prevBtnDisabled}
            intent="neutralSoft"
            label="Greetings card icon for left slide"
            className="rounded-tr-none rounded-br-none"
          >
            <ChevronLeft />
          </IconButton>
          <IconButton
            onClick={() => scrollTo("right", scrollRef, 400)}
            disabled={nextBtnDisabled}
            as={motion.button}
            intent="neutralSoft"
            label="Greetings card icon for right slide"
            className="rounded-tl-none rounded-bl-none"
          >
            <ChevronRight />
          </IconButton>
        </div>
      </header>
      <div
        ref={scrollRef}
        className="flex gap-x-6 overflow-x-auto scrollbar-none -mr-6 pr-6"
      >
        {cards.map(({ id, image }) => (
          <figure
            key={id}
            className="relative w-[230px] shrink-0 aspect-[23/25] overflow-hidden rounded-4 border border-soft"
          >
            <Link href={`/business-tools/greeting-cards/slug`}>
              <Image
                alt="Greetings Card Image"
                fill
                className="object-cover"
                src={image}
              />
            </Link>
          </figure>
        ))}
      </div>
    </div>
  );
}
export { GreetingCardsRow };
