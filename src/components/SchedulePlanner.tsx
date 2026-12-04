import { type FormEvent, useEffect, useState } from 'react';
import { CalendarPlus, Check, Trash2 } from 'lucide-react';

type PriorityLevel = '높음' | '보통' | '여유';
type StatusFilter = '전체' | '진행 중' | '완료';

interface ScheduleItem {
  id: string;
  date: string;
  title: string;
  note: string;
  priority: PriorityLevel;
  completed: boolean;
}

const STORAGE_KEY = 'kwonmi_schedule_items';

const INITIAL_ITEMS: ScheduleItem[] = [
  {
    id: 'task-1',
    date: '2026-12-03',
    title: '거실 소파와 원목 협탁 위치 새로 옮기기',
    note: '창가 동선 먼저 확인하고 가구 바닥 보호 패드 붙이기',
    priority: '높음',
    completed: false,
  },
  {
    id: 'task-2',
    date: '2026-12-05',
    title: '주말 가족 식사 자리 준비 및 안부 연락하기',
    note: '좋아하는 메뉴 미리 여쭤보고 다과 챙기기',
    priority: '보통',
    completed: false,
  },
  {
    id: 'task-3',
    date: '2026-12-07',
    title: '새로운 취미 원데이 클래스 일정 알아보기',
    note: '주말 오전 시간대 위주로 즐거운 경험 찾아보기',
    priority: '여유',
    completed: true,
  },
];

function formatKoreanDate(dateString: string): string {
  if (!dateString) {
    return '-';
  }
  const parts = dateString.split('-');
  if (parts.length !== 3) {
    return dateString;
  }
  return `${parts[0]}.${parts[1]}.${parts[2]}`;
}

export default function SchedulePlanner() {
  const [items, setItems] = useState<ScheduleItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ScheduleItem[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // 저장된 일정이 없거나 읽을 수 없으면 기본 일정을 보여줍니다.
    }
    return INITIAL_ITEMS;
  });

  const [title, setTitle] = useState('');
  const [date, setDate] = useState('2026-12-03');
  const [priority, setPriority] = useState<PriorityLevel>('보통');
  const [note, setNote] = useState('');
  const [filter, setFilter] = useState<StatusFilter>('전체');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // 브라우저 저장 한도를 초과해도 현재 화면 상태는 유지합니다.
    }
  }, [items]);

  const handleAddItem = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setFormError('맡은 일이나 계획할 내용을 입력해 주세요.');
      return;
    }

    const newItem: ScheduleItem = {
      id: `task-${Date.now()}`,
      date: date || '2026-12-03',
      title: trimmedTitle,
      note: note.trim(),
      priority,
      completed: false,
    };

    setItems((prev) =>
      [...prev, newItem].sort((a, b) => a.date.localeCompare(b.date)),
    );
    setTitle('');
    setNote('');
    setPriority('보통');
    setFormError(null);
  };

  const handleToggleComplete = (id: string) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item,
      ),
    );
  };

  const handleDeleteItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearCompleted = () => {
    setItems((prev) => prev.filter((item) => !item.completed));
  };

  const totalCount = items.length;
  const completedCount = items.filter((item) => item.completed).length;
  const activeCount = totalCount - completedCount;
  const completionRate =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const filteredItems = items.filter((item) => {
    if (filter === '진행 중') {
      return !item.completed;
    }
    if (filter === '완료') {
      return item.completed;
    }
    return true;
  });

  return (
    <section
      id="schedule-planner"
      aria-labelledby="schedule-heading"
      className="mt-10 sm:mt-14"
    >
      {/* 섹션 제목 */}
      <div className="mb-7 flex flex-col gap-1.5 border-b border-[#3b2317]/20 pb-5 sm:mb-8">
        <p className="text-base font-semibold text-[#3b2317] sm:text-lg">
          책임감 있는 실행
        </p>
        <h2
          id="schedule-heading"
          className="text-3xl font-bold tracking-tight text-[#1e110b] sm:text-4xl"
        >
          끝까지 해내는 일정관리 표
        </h2>
      </div>

      {/* 메인 일정관리 컨테이너 */}
      <div className="rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] p-6 sm:p-10">
        {/* 일정 추가 입력 폼 */}
        <form onSubmit={handleAddItem} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
            <div className="md:col-span-5">
              <label
                htmlFor="schedule-title"
                className="mb-1.5 block text-base font-bold text-[#23140d]"
              >
                할 일
              </label>
              <input
                id="schedule-title"
                type="text"
                value={title}
                onChange={(event) => {
                  setTitle(event.target.value);
                  if (formError) {
                    setFormError(null);
                  }
                }}
                placeholder="예: 서재 책장 정리 끝까지 마무리하기"
                className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <label
                htmlFor="schedule-date"
                className="mb-1.5 block text-base font-bold text-[#23140d]"
              >
                목표 날짜
              </label>
              <input
                id="schedule-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base tabular-nums text-[#23140d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <label
                htmlFor="schedule-priority"
                className="mb-1.5 block text-base font-bold text-[#23140d]"
              >
                중요도
              </label>
              <select
                id="schedule-priority"
                value={priority}
                onChange={(event) =>
                  setPriority(event.target.value as PriorityLevel)
                }
                className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base text-[#23140d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
              >
                <option value="높음">높음</option>
                <option value="보통">보통</option>
                <option value="여유">여유</option>
              </select>
            </div>

            <div className="flex items-end md:col-span-2">
              <button
                type="submit"
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-5 py-3 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] focus-visible:ring-offset-2"
              >
                <CalendarPlus className="h-5 w-5" aria-hidden="true" />
                <span>일정 추가</span>
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="schedule-note"
              className="mb-1.5 block text-base font-bold text-[#23140d]"
            >
              실행 메모 (선택)
            </label>
            <input
              id="schedule-note"
              type="text"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="끝까지 해내기 위해 기억할 점이나 준비물을 적어 보세요"
              className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
            />
          </div>

          {formError && (
            <p role="alert" className="text-base font-medium text-[#b91c1c]">
              {formError}
            </p>
          )}
        </form>

        {/* 요약 정보 및 상태 필터 */}
        <div className="mt-8 flex flex-col gap-4 border-t border-[#efe2d2] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2 text-base font-medium tabular-nums text-[#543d30]">
            <span>전체 {totalCount}건</span>
            <span aria-hidden="true" className="text-[#cbb59d]">
              ·
            </span>
            <span>진행 중 {activeCount}건</span>
            <span aria-hidden="true" className="text-[#cbb59d]">
              ·
            </span>
            <span>완료 {completedCount}건</span>
            <span aria-hidden="true" className="text-[#cbb59d]">
              ·
            </span>
            <span className="font-bold text-[#c84e10]">
              달성률 {completionRate}%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['전체', '진행 중', '완료'] as StatusFilter[]).map((status) => {
              const isSelected = filter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilter(status)}
                  aria-pressed={isSelected}
                  className={`cursor-pointer whitespace-nowrap shrink-0 rounded-xl px-4 py-2 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] ${
                    isSelected
                      ? 'bg-[#c84e10] text-[#fffdf9]'
                      : 'border border-[#e6d6c2] bg-[#faf3e8] text-[#543d30] hover:border-[#c84e10] hover:text-[#23140d]'
                  }`}
                >
                  {status}
                </button>
              );
            })}

            {completedCount > 0 && (
              <button
                type="button"
                onClick={handleClearCompleted}
                className="ml-1 cursor-pointer whitespace-nowrap shrink-0 px-3 py-2 text-base font-medium text-[#6e5242] transition-colors hover:text-[#23140d] focus-visible:outline-none focus-visible:underline"
              >
                완료 비우기
              </button>
            )}
          </div>
        </div>

        {/* 일정관리 표 */}
        <div className="mt-6 overflow-x-auto border-t border-[#efe2d2]">
          {filteredItems.length === 0 ? (
            <div className="py-14 text-center">
              <p className="text-xl font-bold text-[#23140d]">
                {filter === '전체'
                  ? '아직 등록된 일정이 없어요.'
                  : `${filter} 상태의 일정이 아직 없어요.`}
              </p>
              <p className="mt-2 text-lg text-[#543d30]">
                위 입력칸에서 오늘 해낼 일을 추가해 계획을 시작해 보세요.
              </p>
            </div>
          ) : (
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="border-b border-[#e6d6c2] text-base font-bold text-[#3b2317]">
                  <th scope="col" className="w-16 py-4 pr-3 text-center">
                    확인
                  </th>
                  <th scope="col" className="w-36 py-4 px-3">
                    목표 날짜
                  </th>
                  <th scope="col" className="py-4 px-3">
                    맡은 일 및 실행 메모
                  </th>
                  <th scope="col" className="w-24 py-4 px-3">
                    중요도
                  </th>
                  <th scope="col" className="w-24 py-4 px-3">
                    상태
                  </th>
                  <th scope="col" className="w-20 py-4 pl-3 text-right">
                    관리
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#efe2d2]">
                {filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className={`transition-colors ${
                      item.completed ? 'bg-[#faf3e8]/60' : 'hover:bg-[#fff7ec]/70'
                    }`}
                  >
                    <td className="py-5 pr-3 text-center align-top">
                      <button
                        type="button"
                        onClick={() => handleToggleComplete(item.id)}
                        aria-label={
                          item.completed
                            ? `${item.title} 진행 중으로 되돌리기`
                            : `${item.title} 완료 표시하기`
                        }
                        aria-pressed={item.completed}
                        className={`inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] ${
                          item.completed
                            ? 'border-[#3b2317] bg-[#3b2317] text-[#fffdf9]'
                            : 'border-[#cfa980] bg-[#fffdf9] text-transparent hover:border-[#c84e10]'
                        }`}
                      >
                        <Check className="h-5 w-5" strokeWidth={2.5} aria-hidden="true" />
                      </button>
                    </td>

                    <td className="whitespace-nowrap px-3 py-5 align-top text-base font-medium tabular-nums text-[#543d30]">
                      {formatKoreanDate(item.date)}
                    </td>

                    <td className="px-3 py-5 align-top">
                      <p
                        className={`text-lg font-bold leading-snug ${
                          item.completed
                            ? 'text-[#8f715d] line-through'
                            : 'text-[#23140d]'
                        }`}
                      >
                        {item.title}
                      </p>
                      {item.note && (
                        <p className="mt-1 text-base leading-relaxed text-[#6e5242]">
                          {item.note}
                        </p>
                      )}
                    </td>

                    <td className="whitespace-nowrap px-3 py-5 align-top text-base font-semibold">
                      <span
                        className={
                          item.priority === '높음'
                            ? 'text-[#c84e10]'
                            : item.priority === '보통'
                              ? 'text-[#3b2317]'
                              : 'text-[#6e5242]'
                        }
                      >
                        {item.priority}
                      </span>
                    </td>

                    <td className="whitespace-nowrap px-3 py-5 align-top text-base font-semibold">
                      <span
                        className={
                          item.completed ? 'text-[#3b2317]' : 'text-[#c84e10]'
                        }
                      >
                        {item.completed ? '완료' : '진행 중'}
                      </span>
                    </td>

                    <td className="py-5 pl-3 text-right align-top">
                      <button
                        type="button"
                        onClick={() => handleDeleteItem(item.id)}
                        aria-label={`${item.title} 일정 삭제`}
                        className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#8f715d] transition-colors hover:bg-[#fff0e2] hover:text-[#b91c1c] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </section>
  );
}
