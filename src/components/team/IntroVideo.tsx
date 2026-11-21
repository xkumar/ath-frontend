"use client";
import { Icon } from "@/icons/Icon";
import { useViewer } from "@/components/ui/Viewer";

/** A pulsing gold play button over the profile photo with "Watch <first name>'s intro video"; opens the YouTube video in the viewer. */
export function IntroVideo({ code, first }: { code: string; first: string }) {
  const { open } = useViewer();
  return (
    <button type="button" className="tmp-vid" aria-label={`Watch ${first}'s intro video`} onClick={() => open([{ kind: "video", code, title: `${first}'s intro video` }])}>
      <span className="tmp-pulse" aria-hidden="true">
        <i />
        <i />
        <span className="ab-play">
          <Icon name="ui-play" />
        </span>
      </span>
      <span className="tmp-vl">Watch {first}&apos;s intro video</span>
    </button>
  );
}
