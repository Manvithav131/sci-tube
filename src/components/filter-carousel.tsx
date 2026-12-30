
"use client";

import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface FilterCarouselProps {
  value?: string | null;
  isLoading?: boolean;
  onSelect: (value: string | null) => void;
  data: {
    value: string;
    label: string;
  }[];
}

export const FilterCarousel = ({
  value,
  isLoading,
  onSelect,
  data,
}: FilterCarouselProps) => {
  return (
    <Carousel
      opts={{
        align: "start",
        dragFree: true,
      }}
      className="w-full px-10"
    >
      <CarouselContent className="-ml-3">
        {isLoading ? (
          <div className="flex gap-3 pl-3">
            {Array.from({ length: 10 }).map((_, index) => (
              <Skeleton
                key={index}
                className="h-7 w-20 rounded-full"
              />
            ))}
          </div>
        ) : (
          <>
            <CarouselItem className="basis-auto pl-3">
              <Badge
                variant={!value ? "default" : "secondary"}
                className="cursor-pointer"
                onClick={() => onSelect(null)}
              >
                All
              </Badge>
            </CarouselItem>

            {data.map((item) => (
              <CarouselItem
                key={item.value}
                className="basis-auto pl-3"
              >
                <Badge
                  variant={value === item.value ? "default" : "secondary"}
                  className="cursor-pointer"
                  onClick={() => onSelect(item.value)}
                >
                  {item.label}
                </Badge>
              </CarouselItem>
            ))}
          </>
        )}
      </CarouselContent>

      <CarouselPrevious className="left-0" />
      <CarouselNext className="right-0" />
    </Carousel>
  );
};
