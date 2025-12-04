import { WatchVideoDialog } from "@/components/watch-video-dialog";
import { BodySm, HeadingMd, HeadingXl } from "@/components/ui/typography";
import { useQuery } from "@tanstack/react-query";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import { authAxios } from "@/lib/axios";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { Skeleton } from "@/components/ui/skeleton";
import { useTranslation } from "@/lib/next-i18next";

function ChangeLogList() {
  const dateFormatter = useDateFormatter();
  const { data, isLoading } = useQuery({
    queryKey: ["change-logs"],
    queryFn: async function () {
      const response = await authAxios.get(
        "/support/change-logs/?language=english&platform=web",
      );
      return response.data;
    },
  });

  const { t } = useTranslation();

  return (
    <>
      {!isLoading ? (
        data?.length > 0 ? (
          <ul>
            {data?.map((list) => (
              <li key={list.idx} className="flex gap-x-4">
                <div className="mt-1 relative after:content-[''] after:absolute after:h-[calc(100%-14px)] after:w-[1px] after:bg-fill-primary after:left-[5.5px] after:top-[15px]">
                  <div className="w-3 h-3 bg-fill-primary rounded-full"></div>
                </div>
                <div className="pb-6">
                  <BodySm className="text-primary pb-1">
                    {dateFormatter(new Date(list.date))}
                  </BodySm>
                  <HeadingMd className="pb-3">{list?.title}</HeadingMd>
                  <ul className="text-default-secondary leading-7 pb-6">
                    {list.meta.changes.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                  {list?.video_link && (
                    <WatchVideoDialog
                      videoLabel="watchVideo"
                      linkEmbed={getYoutubeIdFromEmbedLink(list?.video_link)}
                      title={list?.title}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="min-h-[45vh] grid items-center">
            <HeadingXl className="text-default-secondary font-semibold">
              {t("notChangelogAvailable")}
            </HeadingXl>
          </div>
        )
      ) : (
        <ul className="flex flex-col gap-3">
          <li>
            <Skeleton className="h-[20px] w-[20%] rounded-5" />
          </li>
          <li>
            <Skeleton className="h-[20px] w-[80%] rounded-5" />
          </li>
          <li>
            <Skeleton className="h-[20px] w-[80%] rounded-5" />
          </li>
          <li>
            <Skeleton className="h-[20px] w-[80%] rounded-5" />
          </li>
          <li>
            <Skeleton className="h-[20px] w-[80%] rounded-5" />
          </li>
        </ul>
      )}
    </>
  );
}
export { ChangeLogList };
