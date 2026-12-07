export default function Hero() {
  return (
    <header className="max-w-[900px]">
      <p className="font-mono text-[12px] uppercase tracking-[0.18em] text-primary">
        Project intake → structured brief
      </p>
      <h1 className="mt-5 text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-foreground">
        Turn Unclear Ideas Into Clear Project Plans.
      </h1>
      <p className="mt-5 max-w-[560px] text-[15px] leading-relaxed text-muted-foreground md:text-base">
        Built for freelance developers. Paste a vague client request and BriefCraft AI separates what
        is actually confirmed from what is still a guess — then hands you the exact questions to send
        before any work starts.
      </p>
    </header>
  );
}
