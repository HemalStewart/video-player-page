'use client';

import React, { useEffect, useState, useRef, useCallback, useMemo } from 'react';
import YouTube from 'react-youtube';
import {
    ChevronLeft,
    Play,
    Pause,
    SkipBack,
    SkipForward,
    Volume2,
    VolumeX,
    Maximize,
    Bookmark,
} from 'lucide-react';

const QUALITY_ORDER = [
    'highres',
    'hd2160',
    'hd1440',
    'hd1080',
    'hd720',
    'large',
    'medium',
    'small',
    'tiny',
    'auto',
    'default',
];

const QUALITY_LABELS = {
    highres: '2160p+',
    hd2160: '2160p',
    hd1440: '1440p',
    hd1080: '1080p',
    hd720: '720p',
    large: '480p',
    medium: '360p',
    small: '240p',
    tiny: '144p',
    auto: 'Auto',
    default: 'Default',
};

const normalizeQuality = (quality) => {
    if (!quality) return null;
    const lower = `${quality}`.toLowerCase();
    if (lower === 'unknown' || lower === 'default') return 'auto';
    return lower;
};
export const allCourses = {
    1: {
        id: 1,
        title: 'What Is Generative Artificial Intelligence?',
        instructor: 'Pinar Seyhan Demirdag',
        duration: '1h 3m',
        badge: 'Popular',
        badgeColor: 'bg-purple-100 text-purple-800',
        image: 'bg-gradient-to-br from-purple-500 to-pink-500',
        preview: "Learn the fundamentals of generative AI and how it's transforming industries...",
        chapters: [
            {
                id: 1,
                title: 'Introduction',
                lessons: [
                    {
                        id: 1,
                        title: 'What is Generative AI?',
                        duration: '5m 23s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=Vped7Y8Caa8',
                    },
                    {
                        id: 2,
                        title: 'Understanding Foundation Models',
                        duration: '8m 45s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=_zb7WgYfyDs',
                    },
                ],
            },
            {
                id: 2,
                title: 'Core Concepts',
                lessons: [
                    {
                        id: 3,
                        title: 'Training AI Models',
                        duration: '12m 30s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=B5Na9Ehd0QU',
                    },
                    {
                        id: 4,
                        title: 'Generative vs. Discriminative',
                        duration: '15m 22s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=0OI2CKbneHc',
                    },
                    {
                        id: 5,
                        title: 'Ethical Considerations',
                        duration: '9m 18s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=pidy886cj9I',
                    },
                ],
            },
            {
                id: 6,
                title: 'Advanced Topics',
                lessons: [
                    {
                        id: 7,
                        title: 'Future of AI',
                        duration: '5m 23s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=Vped7Y8Caa8',
                    },
                    {
                        id: 8,
                        title: 'Industry Applications',
                        duration: '8m 45s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=_zb7WgYfyDs',
                    },
                ],
            },
            {
                id: 9,
                title: 'Implementation',
                lessons: [
                    {
                        id: 10,
                        title: 'Getting Started',
                        duration: '12m 30s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=B5Na9Ehd0QU',
                    },
                    {
                        id: 11,
                        title: 'Best Practices',
                        duration: '15m 22s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=0OI2CKbneHc',
                    },
                    {
                        id: 12,
                        title: 'Case Studies',
                        duration: '9m 18s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=pidy886cj9I',
                    },
                    {
                        id: 13,
                        title: 'Troubleshooting',
                        duration: '15m 22s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=0OI2CKbneHc',
                    },
                    {
                        id: 14,
                        title: 'Final Thoughts',
                        duration: '9m 18s',
                        completed: false,
                        videoUrl: 'https://www.youtube.com/watch?v=pidy886cj9I',
                    },
                ],
            },
        ],
    },
};

export default function VideoPlayerPage({ courseId, onBack }) {
    const [course, setCourse] = useState(null);
    const [currentLesson, setCurrentLesson] = useState(null);
    const [allLessons, setAllLessons] = useState([]);
    const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
    const [playing, setPlaying] = useState(false);
    const [volume, setVolume] = useState(0.8);
    const [muted, setMuted] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [showControls, setShowControls] = useState(true);
    const [playbackRate, setPlaybackRate] = useState(1.0);
    const [playerReady, setPlayerReady] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [availableQualities, setAvailableQualities] = useState([]);
    const [selectedQuality, setSelectedQuality] = useState(null);

    const videoContainerRef = useRef(null);
    const playerRef = useRef(null);
    const controlsTimeoutRef = useRef(null);
    const timeUpdateIntervalRef = useRef(null);
    const userSelectedQualityRef = useRef(false);
    const lastAppliedQualityRef = useRef(null);
    const qualityFetchTimeoutRef = useRef(null);

    // Initialize course and lessons
    useEffect(() => {
        const idToUse = courseId || 1;
        const foundCourse = allCourses[idToUse];
        if (foundCourse) {
            setCourse(foundCourse);
            const lessons = foundCourse.chapters.flatMap((chapter) => chapter.lessons);
            setAllLessons(lessons);
            if (lessons.length > 0) {
                setCurrentLesson(lessons[0]);
                setCurrentLessonIndex(0);
            }
            setPlayerReady(false);
            setIsLoading(false);
            setPlaying(false);
            setCurrentTime(0);
            setDuration(0);
            setAvailableQualities([]);
            setSelectedQuality(null);
            userSelectedQualityRef.current = false;
            lastAppliedQualityRef.current = null;
            if (qualityFetchTimeoutRef.current) {
                clearTimeout(qualityFetchTimeoutRef.current);
            }
        }
    }, [courseId]);

    // Clean up intervals on unmount
    useEffect(() => {
        return () => {
            if (controlsTimeoutRef.current) {
                clearTimeout(controlsTimeoutRef.current);
            }
            if (timeUpdateIntervalRef.current) {
                clearInterval(timeUpdateIntervalRef.current);
            }
            if (qualityFetchTimeoutRef.current) {
                clearTimeout(qualityFetchTimeoutRef.current);
            }
        };
    }, []);

    // Handle mouse movement for controls visibility
    const handleMouseMove = useCallback(() => {
        setShowControls(true);
        if (controlsTimeoutRef.current) {
            clearTimeout(controlsTimeoutRef.current);
        }
        if (playing) {
            controlsTimeoutRef.current = setTimeout(() => {
                setShowControls(false);
            }, 3000);
        }
    }, [playing]);

    const fetchAvailableQualities = useCallback(() => {
        if (!playerRef.current || typeof playerRef.current.getAvailableQualityLevels !== 'function') {
            setAvailableQualities([]);
            return [];
        }

        let levels = [];
        try {
            levels = playerRef.current.getAvailableQualityLevels() || [];
        } catch (error) {
            console.error('Error fetching quality levels:', error);
        }

        const normalizedLevels = Array.from(
            new Set(levels.map(normalizeQuality).filter(Boolean)),
        );

        const sorted = normalizedLevels
            .filter((quality) => quality && quality !== 'auto')
            .sort((a, b) => {
                const indexA = QUALITY_ORDER.indexOf(a);
                const indexB = QUALITY_ORDER.indexOf(b);
                const safeA = indexA === -1 ? QUALITY_ORDER.length : indexA;
                const safeB = indexB === -1 ? QUALITY_ORDER.length : indexB;
                return safeA - safeB;
            });

        if (normalizedLevels.includes('auto') || sorted.length === 0) {
            sorted.push('auto');
        }

        const currentQuality = normalizeQuality(playerRef.current.getPlaybackQuality?.());
        if (currentQuality && !sorted.includes(currentQuality)) {
            if (currentQuality === 'auto') {
                if (!sorted.includes('auto')) {
                    sorted.push('auto');
                }
            } else {
                sorted.unshift(currentQuality);
            }
        }

        const uniqueSorted = Array.from(new Set(sorted));
        setAvailableQualities(uniqueSorted);
        return uniqueSorted;
    }, []);

    const applyQuality = useCallback((quality) => {
        const normalizedQuality = normalizeQuality(quality);
        if (!normalizedQuality || !playerRef.current) return;

        try {
            const currentQuality = normalizeQuality(playerRef.current.getPlaybackQuality?.());
            if (currentQuality && currentQuality === normalizedQuality) {
                lastAppliedQualityRef.current = normalizedQuality;
                return;
            }

            if (normalizedQuality === 'auto') {
                playerRef.current.setPlaybackQuality?.('auto');
            } else {
                playerRef.current.setPlaybackQuality?.(normalizedQuality);
                playerRef.current.setPlaybackQualityRange?.(normalizedQuality, normalizedQuality);
            }
            lastAppliedQualityRef.current = normalizedQuality;
        } catch (error) {
            console.error('Error applying playback quality:', error);
        }
    }, []);

    const ensurePreferredQuality = useCallback(() => {
        if (!playerRef.current) return;
        const preferredRaw = userSelectedQualityRef.current && selectedQuality ? selectedQuality : lastAppliedQualityRef.current;
        const preferred = normalizeQuality(preferredRaw);
        if (!preferred) return;

        try {
            fetchAvailableQualities();
            const currentQuality = normalizeQuality(playerRef.current.getPlaybackQuality?.());
            if (currentQuality !== preferred) {
                applyQuality(preferred);
            }
        } catch (error) {
            console.error('Error ensuring playback quality:', error);
        }
    }, [applyQuality, fetchAvailableQualities, selectedQuality]);

    const bootstrapQuality = useCallback(
        (attempts = 3) => {
            if (!playerRef.current) return;

            const levels = fetchAvailableQualities();
            if (!levels.length) {
                const currentQuality = normalizeQuality(playerRef.current.getPlaybackQuality?.());
                if (currentQuality) {
                    setSelectedQuality((prev) => (prev === currentQuality ? prev : currentQuality));
                    applyQuality(currentQuality);
                    return;
                }
                if (attempts > 0) {
                    qualityFetchTimeoutRef.current = setTimeout(() => bootstrapQuality(attempts - 1), 500);
                }
                return;
            }

            let targetQuality = null;
            const normalizedSelected = normalizeQuality(selectedQuality);
            if (userSelectedQualityRef.current && normalizedSelected) {
                targetQuality = normalizedSelected;
                if (!levels.includes(targetQuality)) {
                    setSelectedQuality((prev) => (prev === targetQuality ? prev : targetQuality));
                    applyQuality(targetQuality);
                    if (attempts > 0) {
                        qualityFetchTimeoutRef.current = setTimeout(() => bootstrapQuality(attempts - 1), 500);
                    }
                    return;
                }
            } else if (lastAppliedQualityRef.current && levels.includes(lastAppliedQualityRef.current)) {
                targetQuality = lastAppliedQualityRef.current;
            } else if (levels.length) {
                targetQuality = levels[0];
            }

            if (!targetQuality) {
                targetQuality = 'auto';
            }

            if (targetQuality) {
                setSelectedQuality((prev) => (prev === targetQuality ? prev : targetQuality));
                applyQuality(targetQuality);
            }
        },
        [applyQuality, fetchAvailableQualities, selectedQuality],
    );

    // Lesson navigation functions
    const selectLesson = useCallback(
        (lessonId) => {
            const lessonIndex = allLessons.findIndex((lesson) => lesson.id === lessonId);
            if (lessonIndex !== -1 && lessonIndex !== currentLessonIndex) {
                const lesson = allLessons[lessonIndex];

                if (timeUpdateIntervalRef.current) {
                    clearInterval(timeUpdateIntervalRef.current);
                    timeUpdateIntervalRef.current = null;
                }

                setIsLoading(true);
                setPlayerReady(false);
                setPlaying(false);
                setCurrentTime(0);
                setDuration(0);

                setCurrentLesson(lesson);
                setCurrentLessonIndex(lessonIndex);
                setAvailableQualities([]);
                setSelectedQuality(null);
                userSelectedQualityRef.current = false;
                lastAppliedQualityRef.current = null;
                if (qualityFetchTimeoutRef.current) {
                    clearTimeout(qualityFetchTimeoutRef.current);
                }
            }
        },
        [allLessons, currentLessonIndex],
    );

    const handlePreviousLesson = useCallback(() => {
        if (currentLessonIndex > 0) {
            const prevLesson = allLessons[currentLessonIndex - 1];
            selectLesson(prevLesson.id);
        }
    }, [allLessons, currentLessonIndex, selectLesson]);

    const handleNextLesson = useCallback(() => {
        if (currentLessonIndex < allLessons.length - 1) {
            const nextLesson = allLessons[currentLessonIndex + 1];
            selectLesson(nextLesson.id);
        }
    }, [allLessons, currentLessonIndex, selectLesson]);

    // YouTube player event handlers
    const handleOnReady = useCallback(
        (event) => {
            playerRef.current = event.target;
            setPlayerReady(true);
            setIsLoading(false);

            try {
                fetchAvailableQualities();
                const videoDuration = event.target.getDuration();
                setDuration(videoDuration);

                event.target.setVolume(volume * 100);
                if (muted) {
                    event.target.mute();
                } else {
                    event.target.unMute();
                }

                event.target.setPlaybackRate(playbackRate);
                userSelectedQualityRef.current = Boolean(selectedQuality);
                if (qualityFetchTimeoutRef.current) {
                    clearTimeout(qualityFetchTimeoutRef.current);
                }
                qualityFetchTimeoutRef.current = setTimeout(() => bootstrapQuality(3), 400);
            } catch (error) {
                console.error('Error initializing player:', error);
            }
        },
        [bootstrapQuality, muted, playbackRate, selectedQuality, volume],
    );

    const handleOnStateChange = useCallback(
        (event) => {
            switch (event.data) {
                case -1:
                    setIsLoading(true);
                    break;
                case 0:
                    setPlaying(false);
                    handleNextLesson();
                    break;
                case 1:
                    setPlaying(true);
                    setIsLoading(false);
                    ensurePreferredQuality();
                    break;
                case 2:
                    setPlaying(false);
                    break;
                case 3:
                    setIsLoading(true);
                    ensurePreferredQuality();
                    break;
                case 5:
                    setIsLoading(false);
                    try {
                        const newDuration = playerRef.current?.getDuration?.();
                        if (typeof newDuration === 'number' && !Number.isNaN(newDuration)) {
                            setDuration(newDuration);
                        }
                    } catch (error) {
                        console.error('Error updating duration on cue:', error);
                    }
                    if (qualityFetchTimeoutRef.current) {
                        clearTimeout(qualityFetchTimeoutRef.current);
                    }
                    qualityFetchTimeoutRef.current = setTimeout(() => bootstrapQuality(2), 300);
                    break;
                default:
                    break;
            }
        },
        [bootstrapQuality, ensurePreferredQuality, handleNextLesson],
    );

    const handleOnError = useCallback((event) => {
        console.error('YouTube player error:', event.data);
        setIsLoading(false);
        setPlayerReady(false);
    }, []);

    // Time update interval
    useEffect(() => {
        if (playing && playerReady && playerRef.current) {
            timeUpdateIntervalRef.current = setInterval(() => {
                try {
                    const time = playerRef.current.getCurrentTime();
                    setCurrentTime(time);
                } catch (error) {
                    console.error('Error reading current time:', error);
                }
            }, 1000);
        } else if (timeUpdateIntervalRef.current) {
            clearInterval(timeUpdateIntervalRef.current);
            timeUpdateIntervalRef.current = null;
        }

        return () => {
            if (timeUpdateIntervalRef.current) {
                clearInterval(timeUpdateIntervalRef.current);
            }
        };
    }, [playing, playerReady]);

    // Player control functions
    const handlePlayPause = useCallback(() => {
        if (!playerReady || !playerRef.current) return;

        try {
            if (playing) {
                playerRef.current.pauseVideo();
            } else {
                playerRef.current.playVideo();
            }
        } catch (error) {
            console.error('Error toggling playback:', error);
        }
    }, [playing, playerReady]);

    const handleSeek = useCallback(
        (seconds) => {
            if (!playerReady || !playerRef.current) return;

            try {
                const current = playerRef.current.getCurrentTime();
                const newTime = Math.max(0, Math.min(duration, current + seconds));
                playerRef.current.seekTo(newTime);
                setCurrentTime(newTime);
            } catch (error) {
                console.error('Error seeking:', error);
            }
        },
        [duration, playerReady],
    );

    const handleSeekChange = useCallback(
        (event) => {
            if (!playerReady || !playerRef.current) return;

            const newTime = parseFloat(event.target.value);
            try {
                playerRef.current.seekTo(newTime);
                setCurrentTime(newTime);
            } catch (error) {
                console.error('Error changing seek position:', error);
            }
        },
        [playerReady],
    );

    const handleVolumeChange = useCallback(
        (event) => {
            const newVolume = parseFloat(event.target.value);
            setVolume(newVolume);
            setMuted(newVolume === 0);

            if (playerReady && playerRef.current) {
                try {
                    playerRef.current.setVolume(newVolume * 100);
                    if (newVolume === 0) {
                        playerRef.current.mute();
                    } else if (muted) {
                        playerRef.current.unMute();
                    }
                } catch (error) {
                    console.error('Error adjusting volume:', error);
                }
            }
        },
        [muted, playerReady],
    );

    const handleToggleMute = useCallback(() => {
        if (!playerReady || !playerRef.current) return;

        try {
            if (muted) {
                playerRef.current.unMute();
                setMuted(false);
            } else {
                playerRef.current.mute();
                setMuted(true);
            }
        } catch (error) {
            console.error('Error toggling mute:', error);
        }
    }, [muted, playerReady]);

    const handlePlaybackRateChange = useCallback(
        (newRate) => {
            setPlaybackRate(newRate);
            if (playerReady && playerRef.current) {
                try {
                    playerRef.current.setPlaybackRate(newRate);
                } catch (error) {
                    console.error('Error setting playback rate:', error);
                }
            }
        },
        [playerReady],
    );

    const handleQualityChange = useCallback(
        (event) => {
            const normalized = normalizeQuality(event.target.value);
            if (!normalized) return;

            setSelectedQuality(normalized);
            userSelectedQualityRef.current = true;
            if (qualityFetchTimeoutRef.current) {
                clearTimeout(qualityFetchTimeoutRef.current);
            }
            applyQuality(normalized);
            qualityFetchTimeoutRef.current = setTimeout(() => {
                ensurePreferredQuality();
                bootstrapQuality(2);
            }, 400);
        },
        [applyQuality, bootstrapQuality, ensurePreferredQuality],
    );

    const handlePlaybackQualityChange = useCallback(
        (event) => {
            const normalized = normalizeQuality(event?.data);
            if (!normalized) return;
            fetchAvailableQualities();
            lastAppliedQualityRef.current = normalized;
            if (!userSelectedQualityRef.current) {
                setSelectedQuality((prev) => (prev === normalized ? prev : normalized));
            }
        },
        [fetchAvailableQualities],
    );

    const toggleFullscreen = useCallback(() => {
        const element = videoContainerRef.current;
        if (!element || typeof document === 'undefined') return;

        try {
            if (!document.fullscreenElement) {
                element.requestFullscreen?.();
            } else {
                document.exitFullscreen?.();
            }
        } catch (error) {
            console.error('Error toggling fullscreen:', error);
        }
    }, []);

    // Utility helpers
    const formatTime = (seconds) => {
        if (!seconds || Number.isNaN(seconds)) return '0:00';
        const minutes = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    const getVideoId = (url) => {
        if (!url) return null;
        const match = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/);
        return match ? match[1] : null;
    };

    const getQualityLabel = (quality) => QUALITY_LABELS[quality] || (quality ? quality.toUpperCase() : '');

    const videoId = getVideoId(currentLesson?.videoUrl);
    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
    const currentReportedQuality = normalizeQuality(playerRef.current?.getPlaybackQuality?.());
    const qualityOptions = useMemo(() => {
        const options = new Set(availableQualities.map(normalizeQuality));
        if (selectedQuality) {
            options.add(normalizeQuality(selectedQuality));
        }
        if (currentReportedQuality) {
            options.add(currentReportedQuality);
        }
        options.add('auto');

        return Array.from(options)
            .filter(Boolean)
            .sort((a, b) => {
                const indexA = QUALITY_ORDER.indexOf(a);
                const indexB = QUALITY_ORDER.indexOf(b);
                const safeA = indexA === -1 ? QUALITY_ORDER.length : indexA;
                const safeB = indexB === -1 ? QUALITY_ORDER.length : indexB;
                return safeA - safeB;
            });
    }, [availableQualities, currentReportedQuality, selectedQuality]);

    const qualitySelectValue = selectedQuality || currentReportedQuality || 'auto';
    const isQualityDisabled = !playerReady || qualityOptions.length === 0;

    useEffect(() => {
        if (!playerReady || !selectedQuality) {
            return;
        }
        applyQuality(selectedQuality);
    }, [applyQuality, playerReady, selectedQuality]);

    const opts = useMemo(
        () => ({
            width: '100%',
            height: '100%',
            playerVars: {
                autoplay: 0,
                controls: 0,
                modestbranding: 1,
                rel: 0,
                showinfo: 0,
                fs: 0,
                disablekb: 1,
                iv_load_policy: 3,
                playsinline: 1,
            },
        }),
        [],
    );

    if (!course) {
        return (
            <div className="flex items-center justify-center py-32 bg-gray-50">
                <div className="flex items-center space-x-3 rounded-xl bg-white px-6 py-4 shadow-md border border-gray-100">
                    <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                    <p className="text-sm text-gray-600">Loading course details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white">
            <div className="flex flex-col lg:flex-row gap-4 max-w-[1415px] mx-auto">
                <div
                    ref={videoContainerRef}
                    className="relative w-full h-64 sm:h-72 md:h-80 lg:flex-1 lg:h-[566px] bg-black overflow-hidden shadow-lg rounded-lg"
                    onMouseMove={handleMouseMove}
                    onMouseLeave={() => setShowControls(false)}
                >
                    {isLoading && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 border-4 border-white border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}

                    {currentLesson && videoId && (
                        <div className="w-full h-full">
                            <YouTube
                                videoId={videoId}
                                opts={opts}
                                onReady={handleOnReady}
                                onStateChange={handleOnStateChange}
                                onPlaybackQualityChange={handlePlaybackQualityChange}
                                onError={handleOnError}
                                className="w-full h-full"
                                containerClassName="relative w-full h-full"
                            />
                        </div>
                    )}

                    <div
                        className={`absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent transition-opacity duration-300 pointer-events-none ${
                            showControls ? 'opacity-100' : 'opacity-0'
                        }`}
                    >
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                            <button
                                onClick={handlePlayPause}
                                disabled={!playerReady}
                                className="bg-black/50 hover:bg-black/70 rounded-full p-3 sm:p-4 lg:p-5 transition-all duration-200 backdrop-blur-sm disabled:opacity-50"
                            >
                                {playing ? (
                                    <Pause className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white" />
                                ) : (
                                    <Play className="w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 text-white ml-1" />
                                )}
                            </button>
                        </div>

                        <div className="absolute top-2 sm:top-4 left-2 sm:left-4 right-2 sm:right-4 flex items-center justify-between pointer-events-auto">
                            <div className="bg-black/50 text-white px-2 sm:px-3 py-1 sm:py-2 rounded-lg text-xs sm:text-sm backdrop-blur-sm">
                                <div className="font-medium truncate max-w-[70vw] lg:max-w-none">{currentLesson?.title}</div>
                                <div className="text-gray-300 text-[10px] sm:text-xs">
                                    Lesson {currentLessonIndex + 1} of {allLessons.length} • {currentLesson?.duration}
                                </div>
                            </div>
                        </div>

                        <div className="absolute bottom-0 left-0 right-0 p-2 sm:p-3 lg:p-4 pointer-events-auto">
                            <div className="mb-2 sm:mb-3 lg:mb-4">
                                <div className="relative w-full h-1 sm:h-2 bg-white/20 rounded-lg backdrop-blur-sm">
                                    <div className="absolute top-0 left-0 h-full bg-blue-600 rounded-lg transition-all duration-200" style={{ width: `${progress}%` }} />
                                    <input
                                        type="range"
                                        min={0}
                                        max={duration || 100}
                                        value={currentTime}
                                        onChange={handleSeekChange}
                                        disabled={!playerReady}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-3 lg:gap-4">
                                <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                                    <button
                                        onClick={handlePlayPause}
                                        disabled={!playerReady}
                                        className="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-white/10 disabled:opacity-50"
                                        title={playing ? 'Pause' : 'Play'}
                                    >
                                        {playing ? <Pause className="w-5 h-5 sm:w-6 sm:h-6" /> : <Play className="w-5 h-5 sm:w-6 sm:h-6 ml-0.5" />}
                                    </button>

                                    <button
                                        onClick={handlePreviousLesson}
                                        disabled={currentLessonIndex === 0}
                                        className="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-white/10 disabled:opacity-30"
                                        title="Previous lesson"
                                    >
                                        <SkipBack className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </button>

                                    <button
                                        onClick={handleNextLesson}
                                        disabled={currentLessonIndex === allLessons.length - 1}
                                        className="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-white/10 disabled:opacity-30"
                                        title="Next lesson"
                                    >
                                        <SkipForward className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </button>

                                    <button
                                        onClick={() => handleSeek(-10)}
                                        disabled={!playerReady}
                                        className="hidden sm:inline-flex items-center justify-center text-white hover:text-gray-300 transition-colors px-2 py-1 rounded-full hover:bg-white/10 disabled:opacity-50 text-xs bg-white/10"
                                        title="Rewind 10 seconds"
                                    >
                                        -10s
                                    </button>

                                    <button
                                        onClick={() => handleSeek(10)}
                                        disabled={!playerReady}
                                        className="hidden sm:inline-flex items-center justify-center text-white hover:text-gray-300 transition-colors px-2 py-1 rounded-full hover:bg-white/10 disabled:opacity-50 text-xs bg-white/10"
                                        title="Forward 10 seconds"
                                    >
                                        +10s
                                    </button>

                                    <button
                                        onClick={handleToggleMute}
                                        disabled={!playerReady}
                                        className="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-white/10 disabled:opacity-50"
                                        title={muted || volume === 0 ? 'Unmute' : 'Mute'}
                                    >
                                        {muted || volume === 0 ? <VolumeX className="w-5 h-5 sm:w-6 sm:h-6" /> : <Volume2 className="w-5 h-5 sm:w-6 sm:h-6" />}
                                    </button>

                                    <div className="hidden sm:block">
                                        <div className="relative w-20 sm:w-24 h-1.5 bg-white/20 rounded-lg backdrop-blur-sm">
                                            <div className="absolute top-0 left-0 h-full bg-white rounded-lg transition-all duration-200" style={{ width: `${muted ? 0 : volume * 100}%` }} />
                                            <input
                                                type="range"
                                                min={0}
                                                max={1}
                                                step={0.05}
                                                value={muted ? 0 : volume}
                                                onChange={handleVolumeChange}
                                                disabled={!playerReady}
                                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                                                title="Volume"
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 sm:gap-3 lg:gap-4">
                                    <span className="text-white text-[10px] sm:text-xs lg:text-sm font-mono bg-black/30 px-2 py-1 rounded backdrop-blur-sm">
                                        {formatTime(currentTime)} / {formatTime(duration)}
                                    </span>

                                    <select
                                        value={playbackRate}
                                        onChange={(event) => handlePlaybackRateChange(parseFloat(event.target.value))}
                                        disabled={!playerReady}
                                        className="hidden md:block bg-black/50 text-white text-sm rounded px-2 py-1 border border-white/20 backdrop-blur-sm hover:bg-black/70 transition-colors disabled:opacity-50"
                                        title="Playback speed"
                                    >
                                        <option value={0.5}>0.5×</option>
                                        <option value={0.75}>0.75×</option>
                                        <option value={1}>1×</option>
                                        <option value={1.25}>1.25×</option>
                                        <option value={1.5}>1.5×</option>
                                        <option value={2}>2×</option>
                                    </select>

                                    <select
                                        value={qualitySelectValue}
                                        onChange={handleQualityChange}
                                        disabled={isQualityDisabled}
                                        className="bg-black/50 text-white text-xs sm:text-sm rounded px-2 py-1 border border-white/20 backdrop-blur-sm hover:bg-black/70 transition-colors disabled:opacity-50"
                                        title="Playback quality"
                                    >
                                        {qualityOptions.length === 0 && <option value="">Quality unavailable</option>}
                                        {qualityOptions.map((quality) => (
                                            <option key={quality} value={quality}>
                                                {getQualityLabel(quality)}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        onClick={toggleFullscreen}
                                        className="text-white hover:text-gray-300 transition-colors p-1 rounded-full hover:bg-white/10"
                                        title="Toggle fullscreen"
                                    >
                                        <Maximize className="w-5 h-5 sm:w-6 sm:h-6" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="hidden lg:flex lg:w-[350px] lg:h-[566px] bg-gray-800 text-white flex-shrink-0 flex-col overflow-hidden rounded-lg shadow-lg">
                    <div className="p-4 border-b border-gray-700 flex-shrink-0">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-sm font-medium text-gray-300">Contents</h2>
                            <button onClick={onBack} className="text-sm text-blue-400 hover:text-blue-200 flex items-center">
                                <ChevronLeft className="w-4 h-4 mr-1" /> Back
                            </button>
                        </div>
                        <div className="text-xs text-gray-400">
                            {course.title} • {allLessons.length} lessons
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-96 lg:max-h-full">
                        {course.chapters.map((chapter) => (
                            <div key={chapter.id} className="border-b border-gray-700">
                                <div className="p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-sm font-medium text-white">{chapter.title}</h3>
                                    </div>
                                    <div className="space-y-2">
                                        {chapter.lessons.map((lesson) => {
                                            const index = allLessons.findIndex((l) => l.id === lesson.id);
                                            const isActive = currentLesson && lesson.id === currentLesson.id;
                                            return (
                                                <div
                                                    key={lesson.id}
                                                    onClick={() => selectLesson(lesson.id)}
                                                    className={`flex items-center space-x-3 p-3 rounded cursor-pointer transition-all duration-200 ${
                                                        isActive ? 'bg-gray-700 shadow-lg' : 'hover:bg-gray-700'
                                                    }`}
                                                >
                                                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-gray-600 flex items-center justify-center text-xs text-gray-200">
                                                        {index + 1}
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <p className={`text-sm truncate ${isActive ? 'text-white font-medium' : 'text-gray-300'}`}>{lesson.title}</p>
                                                        <p className="text-xs text-gray-400">{lesson.duration}</p>
                                                    </div>
                                                    <div className="flex items-center space-x-1">
                                                        {lesson.completed && (
                                                            <div className="w-4 h-4 rounded-full bg-green-500 flex items-center justify-center">
                                                                <span className="text-xs text-white">✓</span>
                                                            </div>
                                                        )}
                                                        <button className="text-gray-400 hover:text-white transition-colors">
                                                            <Bookmark className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="block lg:hidden bg-gray-800 rounded-lg text-white mt-4">
                <div className="p-4 border-b border-gray-700">
                    <div className="flex items-center justify-between">
                        <h2 className="text-sm font-medium text-gray-300">Contents</h2>
                        <button onClick={onBack} className="text-sm text-blue-400 hover:text-blue-200 flex items-center">
                            <ChevronLeft className="w-4 h-4 mr-1" /> Back
                        </button>
                    </div>
                </div>

                <div className="max-h-96 overflow-y-auto">
                    {course.chapters.map((chapter) => (
                        <div key={chapter.id} className="border-b border-gray-700">
                            <div className="p-4">
                                <h3 className="text-sm font-medium text-white mb-3">{chapter.title}</h3>
                                <div className="space-y-2">
                                    {chapter.lessons.map((lesson) => {
                                        const isActive = currentLesson && lesson.id === currentLesson.id;
                                        return (
                                            <div
                                                key={lesson.id}
                                                onClick={() => selectLesson(lesson.id)}
                                                className={`flex items-center space-x-3 p-2 rounded cursor-pointer transition-colors ${
                                                    isActive ? 'bg-blue-600' : 'hover:bg-gray-700'
                                                }`}
                                            >
                                                <div className="flex-1 min-w-0">
                                                    <p className={`text-sm truncate ${isActive ? 'text-white font-medium' : 'text-gray-300'}`}>{lesson.title}</p>
                                                    <p className="text-xs text-gray-400">{lesson.duration}</p>
                                                </div>
                                                <button className="text-gray-400 hover:text-white">
                                                    <Bookmark className="w-4 h-4" />
                                                </button>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
