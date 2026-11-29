import { notFound } from "next/navigation";
import { CoupleTemplate } from "@/components/CoupleTemplate";
import { LoveLetterTemplate } from "@/components/LoveLetterTemplate";
import { GiftBoxTemplate } from "@/components/GiftBoxTemplate";
import { NoteCardTemplate } from "@/components/NoteCardTemplate";
import { ChristmasTemplate } from "@/components/ChristmasTemplate";
import { getSite, toPublicSite } from "@/lib/store";

export default async function SitePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const site = await getSite(slug);
  if (!site) notFound();

  const data = toPublicSite(site);

  if (data.templateId === "love-letter") {
    return (
      <LoveLetterTemplate
        slug={slug}
        coupleNames={data.coupleNames}
        theme={data.theme}
        letterTitle={data.letterTitle}
        letterBody={data.letterBody}
        backgroundImage={data.backgroundImage}
        envelopeImage={data.envelopeImage}
        sealImage={data.sealImage}
        songUrl={data.songUrl}
        proposerGender={data.proposerGender}
        celebrationVideo={data.celebrationVideo}
        milestones={data.milestones}
      />
    );
  }

  if (data.templateId === "giang-sinh") {
    return (
      <ChristmasTemplate
        slug={slug}
        coupleNames={data.coupleNames}
        startDate={data.startDate}
        theme={data.theme}
        letterTitle={data.letterTitle}
        letterBody={data.letterBody}
        songTitle={data.songTitle}
        songArtist={data.songArtist}
        songUrl={data.songUrl}
        photos={data.photos}
        milestones={data.milestones}
        wishes={data.wishes ?? []}
        backgroundImage={data.backgroundImage}
      />
    );
  }

  if (data.templateId === "hop-qua") {
    return (
      <GiftBoxTemplate
        slug={slug}
        coupleNames={data.coupleNames}
        theme={data.theme}
        songs={data.songs}
        voiceMessageUrl={data.voiceMessageUrl}
        bouquet={data.bouquet}
        bouquetNote={data.bouquetNote}
        bouquetNoteColor={data.bouquetNoteColor}
        photos={data.photos}
      />
    );
  }

  if (data.templateId === "note-hong") {
    const [firstMilestone] = data.milestones;
    return (
      <NoteCardTemplate
        slug={slug}
        coupleNames={data.coupleNames}
        theme={data.theme}
        message={data.letterBody}
        photo={data.photos[0]}
        envelopeImage={data.envelopeImage}
        letterImage={data.letterImage}
        songTitle={data.songTitle}
        songArtist={data.songArtist}
        songUrl={data.songUrl}
        milestoneDate={firstMilestone?.date}
        milestoneLabel={firstMilestone?.title || undefined}
      />
    );
  }

  return (
    <CoupleTemplate
      slug={slug}
      coupleNames={data.coupleNames}
      startDate={data.startDate}
      theme={data.theme}
      letterTitle={data.letterTitle}
      letterBody={data.letterBody}
      songTitle={data.songTitle}
      songArtist={data.songArtist}
      songUrl={data.songUrl}
      photos={data.photos}
      milestones={data.milestones}
      bouquet={data.bouquet}
      bouquetNote={data.bouquetNote}
      bouquetNoteColor={data.bouquetNoteColor}
    />
  );
}
