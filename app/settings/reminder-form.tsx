"use client";

import { useState, useTransition } from "react";
import { saveReminder } from "@/app/actions/notifications";

const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

// 리마인드: 정한 요일·시각까지 이번 주 사진이 없을 때만 한 번 와요.
export function ReminderForm({
  initial,
}: {
  initial: { weekday: number; time: string; enabled: boolean } | null;
}) {
  const [enabled, setEnabled] = useState(initial?.enabled ?? false);
  const [weekday, setWeekday] = useState(initial?.weekday ?? 6);
  const [time, setTime] = useState(initial?.time ?? "20:00");
  const [message, setMessage] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, startTransition] = useTransition();

  function save() {
    setMessage(null);
    setSaved(false);
    startTransition(async () => {
      try {
        const result = await saveReminder(weekday, time, enabled);
        if (!result.ok) {
          setMessage(result.message ?? "저장하지 못했어요.");
          return;
        }
        setSaved(true);
      } catch {
        setMessage("저장하지 못했어요. 잠시 뒤에 다시 해 주세요.");
      }
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="flex flex-col gap-3"
    >
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => setEnabled(event.target.checked)}
          className="h-5 w-5"
        />
        <span>리마인드 받기</span>
      </label>

      <div className={`flex gap-2 ${enabled ? "" : "opacity-50"}`}>
        <label className="flex flex-1 flex-col gap-1 text-sm">
          요일
          <select
            value={weekday}
            disabled={!enabled}
            onChange={(event) => setWeekday(Number(event.target.value))}
            className="rounded border px-3 py-2 text-base"
          >
            {DAYS.map((day, index) => (
              <option key={day} value={index}>
                {day}요일
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-1 text-sm">
          시각
          <input
            type="time"
            value={time}
            disabled={!enabled}
            required
            onChange={(event) => setTime(event.target.value)}
            className="rounded border px-3 py-2 text-base"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={pending}
        className="self-start rounded border px-3 py-2 disabled:opacity-50"
      >
        {pending ? "저장하는 중…" : "저장"}
      </button>
      {saved && <p className="text-sm">저장했어요.</p>}
      {message && (
        <p role="alert" className="text-sm text-red-600">
          {message}
        </p>
      )}
    </form>
  );
}
