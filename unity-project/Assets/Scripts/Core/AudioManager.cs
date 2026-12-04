using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        private readonly Dictionary<string, AudioClip> _clips = new Dictionary<string, AudioClip>();
        private AudioSource _source;
        private float _lastShootTime;
        private float _lastHitTime;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            _source = gameObject.AddComponent<AudioSource>();
            _source.playOnAwake = false;

            string[] names =
            {
                "click", "shoot", "hit", "pop", "crate_break",
                "chest_unlock", "damage", "victory", "defeat", "explosion", "boss_shatter"
            };
            foreach (var n in names)
            {
                var clip = Resources.Load<AudioClip>("Audio/" + n);
                if (clip != null) _clips[n] = clip;
            }
        }

        public void Play(string key, float volume = 0.85f)
        {
            if (!SaveManager.Data.soundEnabled) return;
            if (key == "shoot")
            {
                if (Time.unscaledTime - _lastShootTime < 0.055f) return;
                _lastShootTime = Time.unscaledTime;
            }
            else if (key == "hit")
            {
                if (Time.unscaledTime - _lastHitTime < 0.045f) return;
                _lastHitTime = Time.unscaledTime;
            }

            if (_clips.TryGetValue(key, out var clip) && clip != null)
            {
                _source.PlayOneShot(clip, volume);
            }
        }
    }
}
