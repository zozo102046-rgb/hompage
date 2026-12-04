import { type FormEvent, useEffect, useState } from 'react';
import {
  AtSign,
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  Heart,
  MessageCircle,
  Send,
  Settings2,
} from 'lucide-react';

type ChannelId = 'kakao' | 'instagram' | 'blog';
type StoryTopic = '일상 이야기' | '고민 나누기' | '응원과 안부' | '가구·인테리어 이야기';

interface ChannelConfig {
  id: ChannelId;
  name: string;
  subtitle: string;
  description: string;
  placeholder: string;
  value: string;
}

interface StoryMessage {
  id: string;
  author: string;
  topic: StoryTopic;
  content: string;
  date: string;
  empathyCount: number;
  empathized: boolean;
  reply?: string;
}

const CHANNELS_STORAGE_KEY = 'kwonmi_social_channels';
const STORIES_STORAGE_KEY = 'kwonmi_empathy_stories';

const DEFAULT_CHANNELS: ChannelConfig[] = [
  {
    id: 'kakao',
    name: '카카오톡',
    subtitle: '실시간 1:1 및 오픈채팅 대화',
    description:
      '편안한 수다부터 진솔한 고민까지, 카카오톡으로 언제든 편하게 말을 걸어 주세요.',
    placeholder: '오픈채팅 주소 또는 카카오톡 아이디 입력',
    value: '',
  },
  {
    id: 'instagram',
    name: '인스타그램',
    subtitle: '일상 공유 및 다이렉트 메시지',
    description:
      '집 꾸미기 기록과 밝은 하루를 나누고, 메시지로 다정한 안부를 주고받아요.',
    placeholder: '인스타그램 주소 또는 계정 이름 입력',
    value: '',
  },
  {
    id: 'blog',
    name: '블로그',
    subtitle: '차분한 글과 안부 게시판 소통',
    description:
      '천천히 마음을 털어놓고 싶을 때, 글과 댓글로 따뜻한 공감을 나눌 수 있어요.',
    placeholder: '블로그 주소 또는 별명 입력',
    value: '',
  },
];

const INITIAL_STORIES: StoryMessage[] = [
  {
    id: 'story-1',
    author: '수진',
    topic: '가구·인테리어 이야기',
    content:
      '요즘 집 분위기가 조금 답답하게 느껴져서 거실 소파 방향을 창가 쪽으로 바꿔 보려고 해요.',
    date: '2026.12.01',
    empathyCount: 3,
    empathized: false,
    reply:
      '창가 쪽으로 소파를 돌리면 햇살이 훨씬 잘 들어와서 기분 전환에 정말 좋을 거예요! 옮기시다가 고민되는 부분 있으면 언제든 이야기 나눠요.',
  },
  {
    id: 'story-2',
    author: '민호',
    topic: '고민 나누기',
    content:
      '새로운 일을 시작하게 되어서 설레기도 하지만, 끝까지 잘 해낼 수 있을지 조금 긴장되네요.',
    date: '2026.12.02',
    empathyCount: 5,
    empathized: false,
    reply:
      '새로운 출발 앞에 설렘과 긴장이 함께 오는 건 당연한 마음이에요. 차근차근 하나씩 해나가시다 보면 분명 멋진 경험으로 남을 거예요. 진심으로 응원합니다!',
  },
];

function getSafeExternalUrl(rawValue: string): string | null {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return null;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatTodayDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}.${month}.${day}`;
}

export default function EmpathyConnect() {
  const [channels, setChannels] = useState<ChannelConfig[]>(() => {
    try {
      const saved = localStorage.getItem(CHANNELS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<ChannelId, string>;
        return DEFAULT_CHANNELS.map((channel) => ({
          ...channel,
          value: typeof parsed[channel.id] === 'string' ? parsed[channel.id] : '',
        }));
      }
    } catch {
      // 기본 채널 상태를 사용합니다.
    }
    return DEFAULT_CHANNELS;
  });

  const [editingChannelId, setEditingChannelId] = useState<ChannelId | null>(null);
  const [channelDraft, setChannelDraft] = useState('');
  const [copiedNotice, setCopiedNotice] = useState<string | null>(null);

  const [stories, setStories] = useState<StoryMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORIES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as StoryMessage[];
        if (Array.isArray(parsed)) {
          return parsed;
        }
      }
    } catch {
      // 기본 공감 이야기 목록을 사용합니다.
    }
    return INITIAL_STORIES;
  });

  const [author, setAuthor] = useState('');
  const [topic, setTopic] = useState<StoryTopic>('일상 이야기');
  const [content, setContent] = useState('');
  const [storyError, setStoryError] = useState<string | null>(null);

  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyDraft, setReplyDraft] = useState('');

  useEffect(() => {
    try {
      const map: Record<string, string> = {};
      channels.forEach((channel) => {
        map[channel.id] = channel.value;
      });
      localStorage.setItem(CHANNELS_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // 저장 한도를 초과해도 현재 화면 상태는 유지합니다.
    }
  }, [channels]);

  useEffect(() => {
    try {
      localStorage.setItem(STORIES_STORAGE_KEY, JSON.stringify(stories));
    } catch {
      // 저장 한도를 초과해도 현재 화면 상태는 유지합니다.
    }
  }, [stories]);

  const showNotice = (message: string) => {
    setCopiedNotice(message);
    window.setTimeout(() => {
      setCopiedNotice((current) => (current === message ? null : current));
    }, 3000);
  };

  const copyText = async (text: string, successMessage: string) => {
    try {
      await navigator.clipboard.writeText(text);
      showNotice(successMessage);
    } catch {
      showNotice('복사 기능을 사용할 수 없는 환경이에요. 직접 선택해 복사해 주세요.');
    }
  };

  const handleOpenEditChannel = (channel: ChannelConfig) => {
    if (editingChannelId === channel.id) {
      setEditingChannelId(null);
      setChannelDraft('');
      return;
    }
    setEditingChannelId(channel.id);
    setChannelDraft(channel.value);
  };

  const handleSaveChannel = (event: FormEvent<HTMLFormElement>, id: ChannelId) => {
    event.preventDefault();
    const trimmed = channelDraft.trim();
    setChannels((prev) =>
      prev.map((channel) =>
        channel.id === id ? { ...channel, value: trimmed } : channel,
      ),
    );
    setEditingChannelId(null);
    setChannelDraft('');
    showNotice(
      trimmed ? '대화 연결 정보를 저장했어요.' : '연결 정보를 비웠어요.',
    );
  };

  const handleAddStory = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setStoryError('들려주고 싶은 이야기를 적어 주세요.');
      return;
    }

    const newStory: StoryMessage = {
      id: `story-${Date.now()}`,
      author: author.trim() || '반가운 이웃',
      topic,
      content: trimmedContent,
      date: formatTodayDate(),
      empathyCount: 0,
      empathized: false,
    };

    setStories((prev) => [newStory, ...prev]);
    setAuthor('');
    setContent('');
    setTopic('일상 이야기');
    setStoryError(null);
    showNotice('이야기가 따뜻하게 등록되었어요.');
  };

  const handleCopyForKakao = () => {
    const trimmedContent = content.trim();
    if (!trimmedContent) {
      setStoryError('먼저 카카오톡으로 보낼 이야기를 적어 주세요.');
      return;
    }
    const sender = author.trim() || '반가운 이웃';
    const formatted = `[권미 님께 보내는 ${topic}]\n보내는 사람: ${sender}\n\n${trimmedContent}`;
    setStoryError(null);
    void copyText(
      formatted,
      '이야기를 복사했어요. 카카오톡 대화창에 바로 붙여넣어 보세요.',
    );
  };

  const handleToggleEmpathy = (id: string) => {
    setStories((prev) =>
      prev.map((story) => {
        if (story.id !== id) {
          return story;
        }
        const nextEmpathized = !story.empathized;
        return {
          ...story,
          empathized: nextEmpathized,
          empathyCount: Math.max(
            0,
            story.empathyCount + (nextEmpathized ? 1 : -1),
          ),
        };
      }),
    );
  };

  const handleSaveReply = (event: FormEvent<HTMLFormElement>, id: string) => {
    event.preventDefault();
    const trimmed = replyDraft.trim();
    if (!trimmed) {
      return;
    }
    setStories((prev) =>
      prev.map((story) =>
        story.id === id ? { ...story, reply: trimmed } : story,
      ),
    );
    setReplyingId(null);
    setReplyDraft('');
  };

  const getChannelIcon = (id: ChannelId) => {
    if (id === 'kakao') {
      return MessageCircle;
    }
    if (id === 'instagram') {
      return AtSign;
    }
    return BookOpen;
  };

  return (
    <section
      id="empathy-connect"
      aria-labelledby="empathy-heading"
      className="mt-10 sm:mt-14"
    >
      {/* 섹션 제목 */}
      <div className="mb-7 flex flex-col gap-1.5 border-b border-[#3b2317]/20 pb-5 sm:mb-8">
        <p className="text-base font-semibold text-[#3b2317] sm:text-lg">
          따뜻한 경청과 공감
        </p>
        <h2
          id="empathy-heading"
          className="text-3xl font-bold tracking-tight text-[#1e110b] sm:text-4xl"
        >
          카카오톡 · 소셜 채널로 이야기 나누기
        </h2>
      </div>

      {/* 안내 알림 */}
      {copiedNotice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center gap-2 rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] px-5 py-3.5 text-base font-semibold text-[#c84e10]"
        >
          <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{copiedNotice}</span>
        </div>
      )}

      {/* 1. 카카오톡 · 소셜 채널 카드 3개 */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-7">
        {channels.map((channel) => {
          const Icon = getChannelIcon(channel.id);
          const safeUrl = getSafeExternalUrl(channel.value);
          const isEditing = editingChannelId === channel.id;

          return (
            <article
              key={channel.id}
              className="flex flex-col justify-between rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] p-7 sm:p-8"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-[#c84e10]">
                      {channel.subtitle}
                    </p>
                    <h3 className="mt-0.5 text-2xl font-bold text-[#23140d]">
                      {channel.name}
                    </h3>
                  </div>
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#fff0e2] text-[#c84e10]">
                    <Icon className="h-6 w-6" strokeWidth={2} aria-hidden="true" />
                  </div>
                </div>

                <p className="text-lg leading-relaxed text-[#543d30]">
                  {channel.description}
                </p>

                {channel.value && (
                  <p className="truncate border-t border-[#efe2d2] pt-3 text-base font-medium text-[#3b2317]">
                    연결 정보: {channel.value}
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-3 border-t border-[#efe2d2] pt-5">
                <div className="flex flex-wrap items-center gap-2.5">
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-4 py-2.5 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                    >
                      <span>{channel.name} 열기</span>
                      <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                  ) : channel.value ? (
                    <button
                      type="button"
                      onClick={() =>
                        void copyText(
                          channel.value,
                          `${channel.name} 연결 정보를 복사했어요.`,
                        )
                      }
                      className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-4 py-2.5 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                    >
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>아이디 복사</span>
                    </button>
                  ) : null}

                  <button
                    type="button"
                    onClick={() => handleOpenEditChannel(channel)}
                    className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 rounded-xl border border-[#e6d6c2] bg-[#faf3e8] px-4 py-2.5 text-base font-semibold text-[#543d30] transition-colors hover:border-[#c84e10] hover:text-[#23140d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                  >
                    <Settings2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isEditing
                        ? '입력 닫기'
                        : channel.value
                          ? '주소 바꾸기'
                          : '내 주소 등록'}
                    </span>
                  </button>
                </div>

                {isEditing && (
                  <form
                    onSubmit={(event) => handleSaveChannel(event, channel.id)}
                    className="space-y-2.5 pt-2"
                  >
                    <label htmlFor={`channel-input-${channel.id}`} className="sr-only">
                      {channel.name} 주소 또는 아이디
                    </label>
                    <input
                      id={`channel-input-${channel.id}`}
                      type="text"
                      value={channelDraft}
                      onChange={(event) => setChannelDraft(event.target.value)}
                      placeholder={channel.placeholder}
                      className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-3.5 py-2.5 text-base text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="cursor-pointer whitespace-nowrap shrink-0 rounded-xl bg-[#c84e10] px-4 py-2 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#9f3b08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                      >
                        저장하기
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingChannelId(null)}
                        className="cursor-pointer whitespace-nowrap shrink-0 px-3 py-2 text-base font-medium text-[#6e5242] hover:text-[#23140d]"
                      >
                        취소
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* 2. 바로 남기는 공감 대화 공간 */}
      <div className="mt-8 rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] p-6 sm:p-10">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* 왼쪽: 이야기 작성하기 */}
          <div className="lg:col-span-5">
            <h3 className="text-2xl font-bold text-[#23140d]">
              이야기 들려주기
            </h3>
            <p className="mt-2 text-lg leading-relaxed text-[#543d30]">
              지금 마음에 담긴 이야기를 남겨 주시거나, 내용을 복사해 카카오톡으로 바로 보내 보세요.
            </p>

            <form onSubmit={handleAddStory} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="story-author"
                  className="mb-1.5 block text-base font-bold text-[#23140d]"
                >
                  보내는 분 이름
                </label>
                <input
                  id="story-author"
                  type="text"
                  value={author}
                  onChange={(event) => setAuthor(event.target.value)}
                  placeholder="예: 지혜"
                  className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="story-topic"
                  className="mb-1.5 block text-base font-bold text-[#23140d]"
                >
                  이야기 주제
                </label>
                <select
                  id="story-topic"
                  value={topic}
                  onChange={(event) =>
                    setTopic(event.target.value as StoryTopic)
                  }
                  className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base text-[#23140d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
                >
                  <option value="일상 이야기">일상 이야기</option>
                  <option value="고민 나누기">고민 나누기</option>
                  <option value="응원과 안부">응원과 안부</option>
                  <option value="가구·인테리어 이야기">가구·인테리어 이야기</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="story-content"
                  className="mb-1.5 block text-base font-bold text-[#23140d]"
                >
                  들려주고 싶은 이야기
                </label>
                <textarea
                  id="story-content"
                  rows={4}
                  value={content}
                  onChange={(event) => {
                    setContent(event.target.value);
                    if (storyError) {
                      setStoryError(null);
                    }
                  }}
                  placeholder="오늘 있었던 일이나 나누고 싶은 고민을 편하게 적어 보세요."
                  className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-4 py-3 text-base leading-relaxed text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
                />
              </div>

              {storyError && (
                <p role="alert" className="text-base font-medium text-[#b91c1c]">
                  {storyError}
                </p>
              )}

              <div className="flex flex-wrap gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-5 py-3 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>이야기 남기기</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyForKakao}
                  className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#e6d6c2] bg-[#faf3e8] px-5 py-3 text-base font-semibold text-[#23140d] transition-colors hover:border-[#c84e10] hover:text-[#c84e10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10]"
                >
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>카카오톡용 복사</span>
                </button>
              </div>
            </form>
          </div>

          {/* 오른쪽: 공감 이야기 목록 */}
          <div className="border-t border-[#efe2d2] pt-8 lg:col-span-7 lg:border-t-0 lg:border-l lg:pl-10 lg:pt-0">
            <div className="mb-6 flex items-baseline justify-between gap-4">
              <h3 className="text-2xl font-bold text-[#23140d]">
                함께 나눈 따뜻한 이야기
              </h3>
              <span className="text-base font-semibold tabular-nums text-[#c84e10]">
                총 {stories.length}개
              </span>
            </div>

            <div className="divide-y divide-[#efe2d2]">
              {stories.map((story) => (
                <article key={story.id} className="py-6 first:pt-0 last:pb-0">
                  <div className="flex flex-wrap items-center gap-2 text-base font-semibold text-[#c84e10]">
                    <span className="text-[#23140d]">{story.author}</span>
                    <span aria-hidden="true" className="text-[#cbb59d]">
                      ·
                    </span>
                    <span>{story.topic}</span>
                    <span aria-hidden="true" className="text-[#cbb59d]">
                      ·
                    </span>
                    <span className="tabular-nums text-[#6e5242]">
                      {story.date}
                    </span>
                  </div>

                  <p className="mt-3 text-lg leading-relaxed text-[#23140d]">
                    {story.content}
                  </p>

                  {story.reply && (
                    <div className="mt-4 border-t border-[#f3e8da] pt-3.5">
                      <p className="text-sm font-bold text-[#c84e10]">
                        권미 님의 공감 답글
                      </p>
                      <p className="mt-1 text-base leading-relaxed text-[#543d30]">
                        {story.reply}
                      </p>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleToggleEmpathy(story.id)}
                      aria-pressed={story.empathized}
                      className={`inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap shrink-0 text-base font-semibold transition-colors focus-visible:outline-none focus-visible:underline ${
                        story.empathized
                          ? 'text-[#c84e10]'
                          : 'text-[#6e5242] hover:text-[#c84e10]'
                      }`}
                    >
                      <Heart
                        className="h-4 w-4"
                        fill={story.empathized ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">
                        공감해요 {story.empathyCount}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (replyingId === story.id) {
                          setReplyingId(null);
                          setReplyDraft('');
                        } else {
                          setReplyingId(story.id);
                          setReplyDraft(story.reply ?? '');
                        }
                      }}
                      className="cursor-pointer whitespace-nowrap shrink-0 text-base font-semibold text-[#543d30] transition-colors hover:text-[#23140d] focus-visible:outline-none focus-visible:underline"
                    >
                      {story.reply ? '공감 답글 고치기' : '공감 답글 달기'}
                    </button>
                  </div>

                  {replyingId === story.id && (
                    <form
                      onSubmit={(event) => handleSaveReply(event, story.id)}
                      className="mt-4 space-y-2.5"
                    >
                      <label htmlFor={`reply-${story.id}`} className="sr-only">
                        공감 답글 입력
                      </label>
                      <textarea
                        id={`reply-${story.id}`}
                        rows={2}
                        value={replyDraft}
                        onChange={(event) => setReplyDraft(event.target.value)}
                        placeholder="따뜻한 경청과 공감이 담긴 답글을 적어 보세요."
                        className="w-full rounded-xl border border-[#dcc8b2] bg-[#faf3e8] px-3.5 py-2.5 text-base text-[#23140d] placeholder:text-[#8f715d] focus:border-[#c84e10] focus:bg-[#fffdf9] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="cursor-pointer whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-4 py-2 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10]"
                        >
                          답글 저장
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingId(null);
                            setReplyDraft('');
                          }}
                          className="cursor-pointer whitespace-nowrap shrink-0 px-3 py-2 text-base font-medium text-[#6e5242] hover:text-[#23140d]"
                        >
                          취소
                        </button>
                      </div>
                    </form>
                  )}
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
