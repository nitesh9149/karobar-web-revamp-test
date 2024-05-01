import { cn } from "@/utils";
import { Combobox, Popover } from "@headlessui/react";
import React, { Fragment, useState } from "react";

const people = [
  { id: 1, name: "Durward Reynolds" },
  { id: 2, name: "Kenton Towne" },
  { id: 3, name: "Therese Wunsch" },
  { id: 4, name: "Benedict Kessler" },
  { id: 5, name: "Katelyn Rohan" },
];

export default function DemoPage() {
  const [query, setQuery] = useState("");
  const [selectedPerson, setSelectedPerson] = useState(people[0]);

  const filteredPeople =
    query === ""
      ? people
      : people.filter((person) => {
          return person.name.toLowerCase().includes(query.toLowerCase());
        });

  return (
    <div className="h-screen overflow-auto">
      <section>
        <p>
          Lorem ipsum dolor, sit amet consectetur adipisicing elit. Modi atque
          quod doloremque nam doloribus animi quam, enim molestiae nobis.
          Necessitatibus vitae quibusdam similique ullam maxime officia
          excepturi quisquam vel eaque. Deleniti iusto eius odio aut. Dolorum
          asperiores numquam itaque exercitationem facilis, deserunt ipsa,
          magni, veritatis sunt vel tempora doloremque porro alias consequuntur.
          Voluptatum totam doloribus, vitae accusantium incidunt quae neque.
          Aliquam, doloribus nam expedita, autem obcaecati magni dignissimos
          quia voluptates ipsum placeat optio repudiandae? Modi, voluptas ipsam
          reprehenderit voluptatem vel numquam quaerat expedita sint iusto
          blanditiis, adipisci rerum voluptates tenetur? In aliquam numquam
          consequatur tenetur illo officiis tempora blanditiis! Est harum minima
          dolorem provident exercitationem tempora pariatur numquam vero dolor
          quam eius rerum, maiores voluptatum et incidunt cum ipsum! Nisi. Cum
          incidunt voluptas, deleniti laborum obcaecati magni voluptate officiis
          qui error ea suscipit maxime. Animi, atque dolores perferendis,
          quaerat sint beatae commodi, quo praesentium debitis aut officiis
          officia maiores vitae! Voluptates adipisci quo deleniti unde
          reprehenderit rem explicabo excepturi porro. At, totam? Nulla tenetur
          aliquam recusandae explicabo maiores vitae? Porro eos labore eius
          molestiae commodi doloremque? Veritatis laudantium facere nesciunt!
          Excepturi ratione labore laboriosam repudiandae eos cupiditate
          distinctio adipisci consequatur, odit error molestiae iusto, tempore
          deserunt culpa corporis provident. Iure error repellendus maiores!
          Illo modi, porro dolores obcaecati repellendus impedit! Excepturi quae
          officia ullam. Nihil eum possimus magni cumque minima error saepe
          doloremque, exercitationem voluptatibus alias voluptatem eos
          laudantium ut ullam totam veritatis, laborum quos deleniti beatae non
          eius porro? Aliquam reiciendis saepe explicabo cum esse consequuntur
          quia quo assumenda sint? Officiis, reiciendis a eaque sed vel magnam
          molestiae mollitia consequatur quidem suscipit tempora, quis hic nemo,
          porro cum dignissimos. Delectus veritatis deleniti ipsa quisquam nemo
          consectetur facere libero corrupti nam perferendis cum, dolores nisi
          officia eveniet at laboriosam eligendi ratione repudiandae, commodi
          repellat placeat nulla molestiae. Vel, ex dolorum. Necessitatibus,
          quam a! Excepturi iure temporibus dolore provident voluptatem!
          Possimus labore assumenda, incidunt laudantium quia reiciendis
          inventore nesciunt id eveniet perferendis, non consequuntur, modi
          voluptatem esse autem soluta quaerat deleniti! Magni sapiente rerum
          fuga, quam illum eos aperiam quas, laboriosam voluptatibus nulla
          consequuntur porro quia? Quasi beatae fugit deleniti neque officiis,
          harum doloremque quos commodi minima amet natus ducimus quibusdam.
          Voluptates quasi illo, quo officiis laudantium repellendus enim
          ducimus sed! Itaque facilis quae magni temporibus unde, inventore
          saepe voluptate alias. Porro temporibus explicabo nostrum error!
          Dolorum assumenda esse libero corrupti. Voluptatum, dolorem beatae ea
          praesentium vitae ipsam officia ratione qui sit ut atque quis. Placeat
          excepturi mollitia suscipit, eos maiores voluptatum. Quam nesciunt
          vero quia, suscipit quisquam ab corrupti ullam. Porro voluptatibus
          facilis animi tempore illo consectetur, expedita temporibus amet
          doloribus. Saepe ipsa, quas neque, animi fugit obcaecati ducimus,
          blanditiis quam voluptatibus iusto provident est similique ea officia
          recusandae debitis. Quasi quos quas deleniti beatae officia sit vel
          molestiae inventore. Ad quae, corporis optio soluta tempora atque
          iusto, cum magni aliquid vitae vel praesentium, et asperiores animi
          quisquam maiores eum. Odit sed expedita obcaecati delectus adipisci
          illum, mollitia temporibus consectetur magnam veniam nisi quas tempore
          pariatur eaque quibusdam minima vero modi asperiores. Aspernatur illum
          illo sequi quo autem maxime fuga. Laudantium temporibus atque illum,
          nulla, tempore, saepe sequi vitae reiciendis vero veritatis earum rem.
          Suscipit, obcaecati tenetur placeat asperiores unde eaque nam dicta,
          dolorum quidem nemo perspiciatis et pariatur quod? Eligendi ex
          voluptate dicta quisquam minus tempora voluptates distinctio harum
          sequi placeat deleniti soluta ipsam sapiente, laborum natus esse
          suscipit ipsum eos recusandae asperiores quae, perspiciatis cum.
          Asperiores, odit architecto. Unde, harum eum suscipit neque nulla
          ratione id molestiae facere quaerat reprehenderit, reiciendis nobis
          consequuntur ipsum ut mollitia eos maiores possimus quia quos? Hic
          eveniet beatae quaerat nisi optio commodi. Ullam id tempora maiores,
          inventore numquam impedit harum. Iusto maxime voluptatem consequuntur
          officiis ipsa nemo vero consectetur, quaerat error delectus, unde
          natus sed laudantium nulla ipsum commodi cumque asperiores aliquam.
          Atque provident impedit, minus laudantium et quasi dignissimos rem
          ipsum magni libero quidem, voluptates architecto eum culpa in optio
          voluptatem voluptas amet similique eaque quia totam. Exercitationem
          delectus distinctio ducimus! Distinctio ea optio perspiciatis nemo,
          animi ut veniam vel aspernatur earum. Vitae reiciendis numquam
          aspernatur doloremque voluptatem accusamus, inventore similique sit
          quasi possimus aliquid officia ex repudiandae saepe eligendi harum!
          Sed magni impedit voluptas id ea maxime iusto vero magnam tempora rem.
          Exercitationem obcaecati sapiente enim dolor, sint doloribus
          blanditiis eius hic iste corrupti officia ratione saepe quas facilis
          nesciunt. Quia laboriosam commodi error explicabo qui earum eius sit
          cumque distinctio aspernatur, dolorum vitae doloribus, voluptas
          voluptates molestiae saepe voluptatum quibusdam consectetur reiciendis
          excepturi perferendis illo? Porro cumque et fugit! Ratione et illum
          asperiores voluptate error maiores deserunt culpa illo ea earum in
          enim possimus nihil iste vero totam officia necessitatibus, eos at,
          ullam iusto repellat quas doloribus. Expedita, deserunt! Officiis
          tenetur quia neque, quasi dicta et molestias voluptas vitae illum
          omnis dignissimos aperiam aut nulla ducimus doloremque animi beatae
          esse placeat, est obcaecati, repudiandae magnam error? Ullam,
          reiciendis perferendis. Quia assumenda ratione expedita fuga sunt
          perferendis tempore temporibus dolores magnam non ullam, placeat cum
          provident voluptatum vitae excepturi quo neque doloribus veritatis!
          Animi deserunt laudantium perspiciatis laboriosam, laborum quibusdam.
          Sint est deleniti dignissimos veniam? Aliquam aut totam, aspernatur
          animi est amet ipsa sapiente aliquid quas porro consectetur. Incidunt
          pariatur et nulla neque enim possimus dolor, nihil exercitationem aut.
          Illum. Iste sunt repudiandae pariatur, magni accusantium provident
          eaque incidunt quae expedita commodi vel eligendi et porro
          reprehenderit necessitatibus ipsa a qui voluptatem blanditiis odit
          delectus. Porro necessitatibus qui beatae voluptas. Saepe, et ab?
          Repudiandae unde quo nisi non est nulla fugiat vero ratione vel harum
          culpa fuga quos quae nemo, quam eligendi magnam deleniti, cum minus,
          earum obcaecati expedita ipsa! Sunt error, molestiae velit quae sit,
          consectetur deleniti incidunt nobis excepturi voluptate voluptates
          deserunt inventore neque quos dolores! Neque ab quae odit distinctio
          at veniam esse sunt voluptas laudantium quia? Eligendi, culpa illum
          aut necessitatibus architecto asperiores consequatur quis corporis rem
          obcaecati deleniti expedita iusto temporibus aliquid cupiditate. Error
          sit dolorem beatae nihil? Alias repellat delectus, voluptatem corporis
          reiciendis nemo! Ad dolor nisi, exercitationem esse necessitatibus
          earum modi maxime, obcaecati alias explicabo delectus. Animi iste
          possimus voluptatum quos voluptas quibusdam autem, ex, natus ratione
          sint itaque illo, sunt consectetur esse! Laborum voluptatem eos
          aspernatur nihil, maxime at repudiandae tempora consequatur earum odio
          laboriosam, rerum suscipit ratione magni. Consequuntur, tenetur
          tempore voluptatum nulla placeat facere alias quidem labore fugiat
          dolor repudiandae? Adipisci totam doloremque magni illum dolorem aut,
          corrupti reprehenderit porro ipsam dignissimos, molestias, rerum
          tenetur veritatis harum expedita accusantium veniam quod officia
          mollitia? Voluptate dicta optio quia nihil non quos. Atque eos non ab?
          Accusamus, esse! Veritatis error minus non magnam ipsa quis, excepturi
          eligendi dolorem hic dignissimos aspernatur recusandae vel doloremque,
          porro accusantium ducimus minima tenetur, esse eum quae! Aliquam
          inventore repellat iste reiciendis veritatis quos deserunt. Accusamus
          tempore quibusdam sequi culpa ipsa perspiciatis cum animi similique.
          Temporibus molestiae eum sapiente minus ea nam libero earum sint nulla
          odio! Corporis, laudantium cum neque error nihil quam nulla deserunt
          perferendis explicabo ab est, maiores cupiditate totam natus sequi
          suscipit aliquam aliquid perspiciatis quidem dolores quas rerum
          molestias? Iusto, quas tenetur! Dolorem vitae corporis provident
          veniam esse modi ratione, pariatur harum culpa facere labore
          perferendis repellendus maiores mollitia. Numquam blanditiis dolore
          recusandae? Hic distinctio dolorum repudiandae est eum optio vero
          impedit! Fuga, veniam laboriosam nulla sunt voluptatem hic amet
          possimus inventore dolores nostrum. Similique eius temporibus natus ab
          eum. Enim ullam voluptas alias ipsa provident? Similique delectus
          commodi eum quod repellendus. Sunt nihil ipsum eaque recusandae natus
          libero consequatur ipsa, et, earum possimus dolores perferendis
          nostrum, consectetur pariatur vitae eos maxime doloribus minus
          corrupti nesciunt! Porro veritatis voluptates dicta aut unde!
          Assumenda reprehenderit officiis vel. Ea in voluptas tenetur magnam
          soluta modi rerum laboriosam vero error velit exercitationem nostrum
          blanditiis repudiandae repellat a delectus libero ratione, at, eaque,
          odio illo aperiam! Repellendus totam doloribus alias sequi earum.
          Architecto dignissimos quo aliquid distinctio assumenda! Iusto
          doloremque veniam voluptas cupiditate animi labore, earum ex maiores
          molestiae nihil pariatur unde explicabo commodi sint et. Soluta
          asperiores libero et voluptatem impedit eos tenetur repudiandae
          aliquid nihil numquam veniam aperiam quasi maxime labore explicabo
          sed, reiciendis dolorum facere omnis ad obcaecati nemo minima iusto
          amet. Asperiores. Fuga in nesciunt ut enim illum quod ipsa deserunt at
          quas, voluptate nemo, nam ad a quibusdam nisi similique excepturi
          ipsum distinctio perspiciatis quos animi. Doloribus laborum dolorem ut
          nulla. Vero voluptatum possimus iusto ratione dolorum? Autem excepturi
          ipsum tempora minus repellat illo eligendi distinctio, doloribus
          commodi fugiat asperiores ullam, aspernatur sit laudantium quaerat,
          hic cum debitis mollitia rerum sint. Consequuntur praesentium,
          voluptas adipisci repudiandae quibusdam omnis voluptatibus, quam sed
          cum commodi dolore dolor beatae delectus natus corporis deserunt fugit
          ducimus harum possimus ad in inventore expedita. Voluptate, facere
          earum. Nesciunt aut recusandae magnam labore soluta nisi quo
          perferendis enim expedita earum, est dignissimos ratione culpa,
          cupiditate tempore illum nostrum ex. Consequuntur porro assumenda eos
          quasi consequatur soluta, ut cumque. Itaque rem est asperiores
          distinctio velit iste assumenda molestiae nesciunt, optio excepturi
          quod dolorem ratione fugiat, cum, debitis non ipsam perspiciatis
          quaerat quae consectetur laborum nulla inventore? Commodi, debitis
          perspiciatis?
        </p>
      </section>
      <section className="flex">
        <div className="relative mt-1">
          <Combobox value={selectedPerson} onChange={setSelectedPerson}>
            <Combobox.Input
              displayValue={(person) => person.name}
              onChange={(event) => setQuery(event.target.value)}
              className="group w-full  text-default   ring-offset-2 ring-offset-soft  outline-none focus-visible:ring-2 focus-visible:ring-focus transition py-2 rounded-4  disabled:cursor-not-allowed disabled:text-disabled disabled:bg-surface-disabled px-3 h-9 relative hover:bg-secondary active:border-hover active:bg-secondary bg-background focus:outline-none  text-16 border-border border hover:border-hover"
            />

            <Combobox.Options className="absolute mt-2 p-2 w-full max-h-60  rounded-4 border bg-background border-border text-default shadow-5 data-[headlessui-state=open]:animate-in data-[headlessui-state=closed]:animate-out data-[headlessui-state=closed]:fade-out-0 data-[headlessui-state=open]:fade-in-0 data-[headlessui-state=closed]:zoom-out-95 data-[headlessui-state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2">
              {filteredPeople.length ? (
                filteredPeople.map((person) => (
                  <Combobox.Option key={person.id} value={person}>
                    {({ active, selected }) => (
                      <li
                        className={cn(
                          "relative text-14 pl-1.5  rounded-3 items-center select-none py-2 text-default outline-none flex",
                          {
                            "font-medium": selected,
                            "bg-tertiary": active,
                          }
                        )}
                      >
                        {selected && (
                          <span className="w-4 h-4 rounded-full bg-fill-primary"></span>
                        )}

                        {person.name}
                      </li>
                    )}
                  </Combobox.Option>
                ))
              ) : (
                <p className="text-center">No Result&apos;s Found</p>
              )}
            </Combobox.Options>
          </Combobox>
        </div>
      </section>
    </div>
  );
}
