# What the engine copies from the real thing

| Behaviour | In the engine | Source, and how sure |
| --- | --- | --- |
| Brightness falls close to 1/time | `I = (1 + t/tau)^-power`, `power` 1 | A student experiment at [Stony Brook](https://www.stonybrook.edu/laser/_jill/reureport.html) measured an exponent of 0.96 after the first minutes. Other work fits [sums of exponentials](https://www.nature.com/articles/s41598-017-07789-2.pdf), so this is a good shape, not a law |
| Charging has a ceiling | Charge approaches 1 and stops | [Counting the photons](https://pmc.ncbi.nlm.nih.gov/articles/PMC5578233/): storage rises with the light received, then levels off |
| Cold holds the light, heat spends it | `cold` slows the clock up to 64 times, `heat` speeds it up to 4. Brightness changes by the same factor | [Cooling to 0 °C largely froze the afterglow and reheating resumed it](https://www.nature.com/articles/s41598-017-07789-2.pdf). The factors are ours, chosen to be visible |
| Green lasts longest | The `pace` map, when you make one. Otherwise one `tau` for the scene | [Review](https://pmc.ncbi.nlm.nih.gov/articles/PMC5445854/): green strontium aluminate near 520 nm, over 30 hours; blue calcium aluminate, over 5 |
| Red and orange are rare as stored light | Advice for the `glow` map | Same review |
| Dim things lose colour and look bluer | `night` | The Purkinje effect. [Durand and Dorsey](https://graphics.cs.yale.edu/sites/default/files/2000_interactivetonemapping.pdf) use a similar shift for night scenes |
| The eye needs time in the dark | `eye`, 2.6 s | Real adaptation can take tens of minutes, according to the same paper. This is theatre |
| Halo around bright things | `bloom`, seven blur sizes added up | [Physically based bloom](https://learnopengl.com/Guest-Articles/2022/Phys.-Based-Bloom) |

## Words

[Persistent luminescence](https://en.wikipedia.org/wiki/Persistent_luminescence) is the strict name of the slow glow. Most people say phosphorescence, which strictly is another mechanism. Say "glow in the dark" to the public and give the strict name once.

## What is not modelled

- **Shadows in depth.** With a `solid` map, each point looks around in 28 directions of the flat picture until something blocks the way. It suits walls, tables and front views, not corridors. It is a small brute-force version of what [radiance cascades](https://arxiv.org/html/2408.14425v1) do better. Without the map, `spill` is blurred light that goes through objects.
- **Colour of the charging light.** The torch charges everything alike, though real paint answers mostly to blue and ultraviolet.
