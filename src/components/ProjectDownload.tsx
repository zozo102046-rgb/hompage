import { useState } from 'react';
import { Archive, Check, FolderArchive, Loader2 } from 'lucide-react';

type DownloadType = 'dist' | 'source';

export default function ProjectDownload() {
  const [downloadingType, setDownloadingType] = useState<DownloadType | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleDownload = async (type: DownloadType) => {
    if (downloadingType) {
      return;
    }

    setDownloadingType(type);
    setErrorMessage(null);
    setNotice(null);

    try {
      const response = await fetch(`/api/download-project?type=${type}`);
      if (!response.ok) {
        throw new Error('압축파일 요청 실패');
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download =
        type === 'dist'
          ? 'kwonmi-web-dist.zip'
          : 'kwonmi-project-source.zip';
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(objectUrl);

      setNotice(
        type === 'dist'
          ? '웹서버에 바로 올릴 수 있는 배포용 압축파일 내려받기를 시작했어요.'
          : '전체 소스 코드 압축파일 내려받기를 시작했어요.',
      );
    } catch {
      setErrorMessage(
        '압축파일을 내려받는 중 문제가 생겼어요. 잠시 후 다시 시도해 주세요.',
      );
    } finally {
      setDownloadingType(null);
    }
  };

  return (
    <section
      id="project-download"
      aria-labelledby="download-heading"
      className="mt-10 sm:mt-14"
    >
      {/* 섹션 제목 */}
      <div className="mb-7 flex flex-col gap-1.5 border-b border-[#3b2317]/20 pb-5 sm:mb-8">
        <p className="text-base font-semibold text-[#3b2317] sm:text-lg">
          웹서버 배포 및 보관
        </p>
        <h2
          id="download-heading"
          className="text-3xl font-bold tracking-tight text-[#1e110b] sm:text-4xl"
        >
          전체 파일 압축파일로 내려받기
        </h2>
      </div>

      {/* 안내 알림 */}
      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="mb-6 flex items-center gap-2 rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] px-5 py-3.5 text-base font-semibold text-[#c84e10]"
        >
          <Check className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#e6d6c2] bg-[#fffdf9] px-5 py-3.5 text-base font-semibold text-[#b91c1c]"
        >
          {errorMessage}
        </div>
      )}

      {/* 다운로드 옵션 2가지 */}
      <div className="rounded-3xl border border-[#e6d6c2] bg-[#fffdf9] p-7 sm:p-10">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-10">
          {/* 옵션 1: 웹서버 바로 업로드용 배포 압축파일 */}
          <div className="flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#fff0e2] text-[#c84e10]">
                  <Archive className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-[#23140d]">
                  웹서버 바로 올리기용 (빌드 파일)
                </h3>
              </div>

              <p className="text-lg leading-relaxed text-[#543d30]">
                웹페이지 실행에 필요한 화면, 스타일, 이미지가 모두 정리된 배포용 압축파일입니다. 압축을 풀고 다른 웹서버에 그대로 올리면 바로 열립니다.
              </p>
            </div>

            <div>
              <button
                type="button"
                disabled={downloadingType !== null}
                onClick={() => void handleDownload('dist')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl bg-[#3b2317] px-6 py-3.5 text-base font-semibold text-[#fffdf9] transition-colors hover:bg-[#c84e10] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] focus-visible:ring-offset-2"
              >
                {downloadingType === 'dist' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>압축파일 만드는 중...</span>
                  </>
                ) : (
                  <>
                    <Archive className="h-5 w-5" aria-hidden="true" />
                    <span>배포용 압축파일 내려받기</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* 옵션 2: 전체 소스 코드 압축파일 */}
          <div className="flex flex-col justify-between space-y-5 border-t border-[#efe2d2] pt-8 md:border-t-0 md:border-l md:pl-10 md:pt-0">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#faf3e8] text-[#3b2317]">
                  <FolderArchive className="h-5 w-5" strokeWidth={2} aria-hidden="true" />
                </div>
                <h3 className="text-2xl font-bold text-[#23140d]">
                  전체 소스 코드 (수정·재빌드용)
                </h3>
              </div>

              <p className="text-lg leading-relaxed text-[#543d30]">
                모든 코드 파일, 설정 파일, 이미지 원본까지 프로젝트 전체가 담긴 압축파일입니다. 다른 컴퓨터나 호스팅 환경에서 내용을 수정해 다시 빌드할 때 사용하세요.
              </p>
            </div>

            <div>
              <button
                type="button"
                disabled={downloadingType !== null}
                onClick={() => void handleDownload('source')}
                className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap shrink-0 rounded-xl border border-[#e6d6c2] bg-[#faf3e8] px-6 py-3.5 text-base font-semibold text-[#23140d] transition-colors hover:border-[#c84e10] hover:text-[#c84e10] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#c84e10] focus-visible:ring-offset-2"
              >
                {downloadingType === 'source' ? (
                  <>
                    <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                    <span>압축파일 만드는 중...</span>
                  </>
                ) : (
                  <>
                    <FolderArchive className="h-5 w-5" aria-hidden="true" />
                    <span>전체 소스 압축파일 내려받기</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
