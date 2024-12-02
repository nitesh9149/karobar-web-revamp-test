import { ChevronLeft, ChevronRight } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingMd } from "@/components/ui/typography";
import mixpanel from "@/lib/mixpanel";
import { scrollTo } from "@/utils";
import { motion, useScroll } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

function GreetingCardsRow({ title, cards }) {
  const scrollRef = useRef(null);
  const { scrollXProgress } = useScroll({ container: scrollRef });
  const [prevBtnDisabled, setPrevBtnDisabled] = useState(true);
  const [nextBtnDisabled, setNextBtnDisabled] = useState(false);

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
        {cards.map(({ idx, image, caption }) => (
          <Link
            key={idx}
            className="relative w-[230px] shrink-0 aspect-[23/25] overflow-hidden rounded-4 border border-soft"
            href={`/business-tools/greeting-cards/` + idx}
            onClick={() => {
              mixpanel.trackViewGreetingCardAction({ idx });
            }}
          >
            <Image alt={caption} fill className="object-cover" src={image} />
          </Link>
        ))}
      </div>
    </div>
  );
}
export { GreetingCardsRow };
