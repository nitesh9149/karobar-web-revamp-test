import { EditIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd } from "@/components/ui/typography";
import { getInitialsOfFirstTwoWords } from "@/utils";
import Image from "next/image";
import { useState } from "react";
import { IncreaseOrDecreaseNumberInput } from "./increase-decrease-number-input";

const SelectItemCard = ({ item }) => {
  const [selectItem, setSelectItem] = useState(false);
  return (
    <div className="border border-border rounded-4 p-4 flex flex-col justify-between gap-3">
      <div className="flex flex-col gap-3">
        {item?.image ? (
          <figure className="w-16 h-16 relative">
            <Image
              className="rounded-3 object-cover"
              alt="item"
              fill
              src={item?.image}
            />
          </figure>
        ) : (
          <div className="w-16 h-16 bg-surface-primary rounded-3 text-primary grid place-items-center font-medium">
            {getInitialsOfFirstTwoWords(item?.title)}
          </div>
        )}

        <BodyMd className="font-medium line-clamp-2">{item?.title}</BodyMd>
        <BodyMd className="text-default-secondary">Rs. 400/pcs</BodyMd>
      </div>
      {selectItem ? (
        <div className="flex gap-2 justify-between">
          <IncreaseOrDecreaseNumberInput />
          <IconButton intent="neutralOutline">
            <EditIcon />
          </IconButton>
          <IconButton
            onClick={() => {
              setSelectItem(false);
            }}
            intent="ghost"
            className="text-icon-error bg-surface-secondary hover:text-icon-error  hover:bg-surface-secondary-hover active:bg-surface-error-hover"
          >
            <TrashIcon />
          </IconButton>
        </div>
      ) : (
        <Button
          onClick={() => {
            setSelectItem(true);
          }}
          size="2"
          intent="neutralAccent"
        >
          Select Item
        </Button>
      )}
    </div>
  );
};

export { SelectItemCard };
