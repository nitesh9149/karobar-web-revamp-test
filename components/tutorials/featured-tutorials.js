import { axios } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { TutorialVideoCard } from "./tutorial-video-card";
import { getYoutubeIdFromEmbedLink } from "@/utils";

function FeaturedTutorials() {
  const { data } = useQuery({
    queryKey: ["tutorials-featured"],
    queryFn: async function () {
      const response = await axios.get(
        "/support/tutorials/featured/?country=np&language=english&platform=web"
      );
      return response.data;
    },
  });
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
