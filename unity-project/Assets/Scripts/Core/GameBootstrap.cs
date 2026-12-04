using UnityEngine;
using UnityEngine.EventSystems;

namespace HomeDefense
{
    public class GameBootstrap : MonoBehaviour
    {
        private static bool _initialized;

        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        private static void AutoBoot()
        {
            if (_initialized) return;
            _initialized = true;

            Application.targetFrameRate = 60;
            GameDataLoader.Load();
            SaveManager.Load();

            // Ensure Main Camera
            Camera cam = Camera.main;
            if (cam == null)
            {
                var camGo = new GameObject("Main Camera");
                camGo.tag = "MainCamera";
                cam = camGo.AddComponent<Camera>();
            }
            cam.orthographic = true;
            cam.orthographicSize = 3.6f;
            cam.transform.position = new Vector3(0f, 0f, -10f);
            cam.backgroundColor = new Color(0.04f, 0.07f, 0.13f, 1f);

            // Ensure EventSystem for UGUI clicks
            if (FindObjectOfType<EventSystem>() == null)
            {
                var esGo = new GameObject("EventSystem");
                esGo.AddComponent<EventSystem>();
                esGo.AddComponent<StandaloneInputModule>();
            }

            // Core Managers
            var root = new GameObject("HomeDefenseRuntime");
            DontDestroyOnLoad(root);

            root.AddComponent<AudioManager>();
            var battle = root.AddComponent<BattleArenaController>();
            var ui = root.AddComponent<GameUIManager>();
            ui.Initialize(battle);
        }
    }
}
