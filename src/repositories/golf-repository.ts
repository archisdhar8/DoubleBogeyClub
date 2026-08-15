import { RoundSession } from "../features/golf/types";
import { supabase } from "../lib/supabase";
import { Round } from "../types";

async function assertResult(result: { error: { message: string } | null }) {
  if (result.error) throw new Error(result.error.message);
}

export const golfRepository = {
  async saveCompletedSession(session: RoundSession, payload: Round, sharedToFeed: boolean) {
    if (!supabase) return false;
    const { data } = await supabase.auth.getUser();
    if (!data.user) return false;
    const ownerId = data.user.id;
    await assertResult(await supabase.from("rounds").upsert({
      id: session.id,
      owner_id: ownerId,
      status: "synced",
      course_provider: session.course.attribution.provider,
      course_provider_id: session.course.id,
      course_name: session.course.name,
      course_snapshot: session.course,
      tee_snapshot: session.tee,
      played_at: session.startedAt,
      completed_at: session.completedAt ?? new Date().toISOString(),
      feedback_mode: payload.feedbackMode,
      caption: payload.caption,
      visibility: payload.feedbackMode === "Private" ? "private" : "friends",
      shared_to_feed: sharedToFeed,
      payload,
      metrics: payload.metrics ?? {},
      updated_at: new Date().toISOString(),
    }));

    const participants = session.match.participants.map((participant, index) => ({
      id: `${session.id}:${participant.id}`,
      round_id: session.id,
      profile_id: participant.id === "me" ? ownerId : null,
      guest_name: participant.id === "me" ? null : participant.name,
      position: index,
    }));
    await assertResult(await supabase.from("round_participants").upsert(participants));

    const scores = session.match.participants.flatMap((participant) =>
      (session.participantScores[participant.id] ?? session.scores).map((score) => ({
        id: `${session.id}:${participant.id}:${score.hole}`,
        round_id: session.id,
        participant_id: `${session.id}:${participant.id}`,
        hole_number: score.hole,
        par: score.par,
        strokes: score.strokes,
        putts: score.putts,
        fairway: score.fairway,
        gir: score.gir,
        penalties: score.penalties,
        notes: score.notes ?? null,
      })),
    );
    await assertResult(await supabase.from("hole_scores").upsert(scores));

    if (session.shots.length) {
      await assertResult(await supabase.from("shots").upsert(session.shots.map((shot, index) => ({
        id: shot.id,
        round_id: session.id,
        participant_id: `${session.id}:me`,
        hole_number: shot.hole,
        sequence: index + 1,
        start_location: shot.start,
        end_location: shot.end,
        distance_yards: shot.distanceYards,
        club: shot.club,
        lie: shot.lie,
        outcome: shot.outcome,
        source: shot.source,
        confidence: shot.confidence,
        motion_evidence: shot.motionEvidence,
      }))));
    }

    await assertResult(await supabase.from("friendly_matches").upsert({
      id: `match:${session.id}`,
      round_id: session.id,
      format: session.match.format,
      stake_points: session.match.stake.points,
      prize: session.match.stake.prize,
      state: { participants: session.match.participants, participantScores: session.participantScores },
      updated_at: new Date().toISOString(),
    }));
    return true;
  },
};
