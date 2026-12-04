using System.Collections.Generic;
using UnityEngine;

namespace HomeDefense
{
    public static class SpriteRegistry
    {
        private static readonly Dictionary<string, Sprite> _cache = new Dictionary<string, Sprite>();
        private static readonly Dictionary<string, Texture2D> _texCache = new Dictionary<string, Texture2D>();

        private static Sprite _circleSprite;
        private static Sprite _squareSprite;

        public static Sprite GetSprite(string resourcePath)
        {
            if (_cache.TryGetValue(resourcePath, out var cached) && cached != null)
                return cached;

            Texture2D tex = Resources.Load<Texture2D>(resourcePath);
            if (tex == null) return null;

            tex.filterMode = FilterMode.Bilinear;
            tex.wrapMode = TextureWrapMode.Clamp;
            Sprite sp = Sprite.Create(
                tex,
                new Rect(0, 0, tex.width, tex.height),
                new Vector2(0.5f, 0.5f),
                100f
            );
            _cache[resourcePath] = sp;
            return sp;
        }

        public static Texture2D GetTexture(string resourcePath)
        {
            if (_texCache.TryGetValue(resourcePath, out var cached) && cached != null)
                return cached;
            Texture2D tex = Resources.Load<Texture2D>(resourcePath);
            if (tex != null) _texCache[resourcePath] = tex;
            return tex;
        }

        public static Sprite GetHeroSprite(string heroId) => GetSprite("Sprites/Heroes/" + heroId);

        public static Sprite GetIconSprite(string name) => GetSprite("Sprites/Icons/" + name);

        public static Sprite GetCircleSprite()
        {
            if (_circleSprite != null) return _circleSprite;
            const int size = 64;
            var tex = new Texture2D(size, size, TextureFormat.RGBA32, false);
            tex.filterMode = FilterMode.Bilinear;
            float r = size * 0.5f;
            for (int y = 0; y < size; y++)
            {
                for (int x = 0; x < size; x++)
                {
                    float dx = x + 0.5f - r;
                    float dy = y + 0.5f - r;
                    float d = Mathf.Sqrt(dx * dx + dy * dy);
                    float alpha = Mathf.Clamp01((r - d) * 0.85f);
                    tex.SetPixel(x, y, new Color(1f, 1f, 1f, alpha));
                }
            }
            tex.Apply();
            _circleSprite = Sprite.Create(tex, new Rect(0, 0, size, size), new Vector2(0.5f, 0.5f), 64f);
            return _circleSprite;
        }

        public static Sprite GetSquareSprite()
        {
            if (_squareSprite != null) return _squareSprite;
            var tex = new Texture2D(4, 4, TextureFormat.RGBA32, false);
            var cols = new Color[16];
            for (int i = 0; i < 16; i++) cols[i] = Color.white;
            tex.SetPixels(cols);
            tex.Apply();
            _squareSprite = Sprite.Create(tex, new Rect(0, 0, 4, 4), new Vector2(0.5f, 0.5f), 4f);
            return _squareSprite;
        }

        public static Font GetDefaultFont()
        {
            Font f = Resources.GetBuiltinResource<Font>("LegacyRuntime.ttf");
            if (f == null) f = Resources.GetBuiltinResource<Font>("Arial.ttf");
            return f;
        }
    }
}
