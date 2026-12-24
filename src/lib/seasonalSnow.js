export function createSnowflakes(count = 28) {
  return Array.from({ length: count }, (_, index) => ({
    left: `${(index * 37) % 100}%`,
    animationDelay: `${-(index % 9)}s`,
    animationDuration: `${7 + (index % 6)}s`,
    opacity: 0.35 + (index % 5) * 0.12,
  }));
}
