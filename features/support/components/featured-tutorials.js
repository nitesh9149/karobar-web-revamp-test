import { TutorialVideoCard } from "./tutorial-video-card";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import { useFeaturedTutorials } from "@/features/support/queries-mutations";

function FeaturedTutorials() {
  const { data } = useFeaturedTutorials();
  return (
    <>
      {data?.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 mb-10 gap-6">
          {data?.map(({ featured_image, video_link, title, idx }) => (
            <TutorialVideoCard
              key={idx}
              thumbnail={featured_image}
              title={title}
              linkEmbed={getYoutubeIdFromEmbedLink(video_link)}
            />
          ))}
        </div>
      )}
    </>
  );
}
export { FeaturedTutorials };
