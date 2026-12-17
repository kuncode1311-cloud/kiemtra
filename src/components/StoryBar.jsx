import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { initialStories } from '../data/posts';

function StoryBar() {
  // null là đang đóng; số là vị trí story đang xem trong mảng.
  const [currentIndex, setCurrentIndex] = useState(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const isOpen = currentIndex !== null;

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeButtonRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === 'Escape') setCurrentIndex(null);
      if (event.key === 'ArrowRight') setCurrentIndex((index) => Math.min(index + 1, initialStories.length - 1));
      if (event.key === 'ArrowLeft') setCurrentIndex((index) => Math.max(index - 1, 0));
      // Giữ tiêu điểm bên trong hộp xem story khi dùng bàn phím.
      if (event.key === 'Tab') {
        const buttons = document.querySelectorAll('.tk-story-viewer button:not(:disabled)');
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      lastTriggerRef.current?.focus();
    };
  }, [isOpen]);

  function openStory(index, event) {
    lastTriggerRef.current = event.currentTarget;
    setCurrentIndex(index);
  }

  const story = isOpen ? initialStories[currentIndex] : null;

  return (
    <>
      <section className="tk-stories" aria-label="Khoảnh khắc nổi bật">
        {initialStories.map((item, index) => (
          <button key={item.id} type="button" className="tk-story-card" onClick={(event) => openStory(index, event)} aria-label={`Xem story của ${item.author}`}>
            <img src={item.image} alt="" className="tk-story-img" />
            <span className="tk-story-scrim" />
            <span className="tk-story-ring"><img src={item.avatar} alt="" /></span>
            <span className="tk-story-meta"><strong>{item.author}</strong><span>{item.caption}</span></span>
          </button>
        ))}
      </section>

      {story && (
        <div className="tk-story-viewer" role="dialog" aria-modal="true" aria-label={`Story của ${story.author}`} onClick={() => setCurrentIndex(null)}>
          <button ref={closeButtonRef} type="button" className="tk-story-close" onClick={() => setCurrentIndex(null)} aria-label="Đóng story"><X size={24} /></button>
          <div className="tk-story-viewer-content" onClick={(event) => event.stopPropagation()}>
            <button type="button" className="tk-story-nav" disabled={currentIndex === 0} onClick={() => setCurrentIndex(currentIndex - 1)} aria-label="Story trước"><ChevronLeft size={26} /></button>
            <article className="tk-story-screen" key={story.id}>
              <img src={story.image} alt={story.caption} className="tk-story-screen-image" />
              <div className="tk-story-screen-shade" />
              <div className="tk-story-screen-top">
                <div className="tk-story-progress" aria-label={`Story ${currentIndex + 1} trên ${initialStories.length}`}>
                  {initialStories.map((item, index) => <span key={item.id} className={index <= currentIndex ? 'is-active' : ''} />)}
                </div>
                <div className="tk-story-person"><img src={story.avatar} alt="" /><strong>{story.author}</strong></div>
              </div>
              <p className="tk-story-caption">{story.caption}</p>
            </article>
            <button type="button" className="tk-story-nav" disabled={currentIndex === initialStories.length - 1} onClick={() => setCurrentIndex(currentIndex + 1)} aria-label="Story tiếp theo"><ChevronRight size={26} /></button>
          </div>
        </div>
      )}
    </>
  );
}

export default StoryBar;
