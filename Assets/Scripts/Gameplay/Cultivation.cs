using System;
using UnityEngine;

namespace Renascer.Gameplay
{
    public enum GrowingEnvironment { Outdoor, Greenhouse, Underwater }

    [Serializable]
    public sealed class CropState
    {
        public string cropId;
        public GrowingEnvironment environment;
        public float growth;
        public float moisture = 1f;
        public float health = 1f;
        public bool harvested;
    }

    // Pure simulation: caller supplies elapsed game time, light and temperature.
    // Serializable state can be persisted with the existing inventory save.
    public static class Cultivation
    {
        public static void Advance(CropState crop, float hours, float light,
            float temperature, bool irrigated, bool powered)
        {
            if (crop == null || crop.harvested || hours <= 0 ||
                float.IsNaN(hours) || float.IsInfinity(hours)) return;
            // Fixed substeps keep long updates consistent with short updates.
            hours = Mathf.Min(hours, 168f);
            while (hours > 0f)
            {
                float dt = Mathf.Min(hours, 0.25f);
                hours -= dt;
                bool aquatic = crop.environment == GrowingEnvironment.Underwater;
                bool controlled = crop.environment != GrowingEnvironment.Outdoor && powered;
                float temp = controlled ? 23f : temperature;
                float illumination = controlled ? Mathf.Max(light, 0.7f) : light;
                crop.moisture = aquatic ? 1f : Mathf.Clamp01(crop.moisture +
                    dt * (irrigated ? 0.25f : -0.025f));
                float suitability = Mathf.Clamp01(1f - Mathf.Abs(temp - 23f) / 18f);
                float conditions = suitability * Mathf.Clamp01(illumination) * crop.moisture;
                if (aquatic && !powered) conditions *= 0.3f;
                crop.health = Mathf.Clamp01(crop.health + dt *
                    (conditions < 0.2f ? -0.025f : 0.01f));
                crop.growth = Mathf.Clamp01(crop.growth + dt * conditions * crop.health / 48f);
            }
        }

        public static int Harvest(CropState crop, SurvivalInventory inventory)
        {
            if (crop == null || inventory == null || crop.harvested ||
                crop.growth < 1f || crop.health <= 0f ||
                string.IsNullOrWhiteSpace(crop.cropId)) return 0;
            int yield = Mathf.Max(1, Mathf.FloorToInt(4f * crop.health));
            inventory.Add(crop.cropId, yield);
            crop.harvested = true;
            return yield;
        }

        public static bool ProcessFood(SurvivalInventory inventory, string cropId,
            bool powered)
        {
            if (!powered || inventory == null || string.IsNullOrWhiteSpace(cropId)
                || cropId == "alimento_processado" || inventory.Count(cropId) < 2)
                return false;
            inventory.items[cropId] -= 2;
            inventory.Add("alimento_processado", 1);
            return true;
        }
    }
}
