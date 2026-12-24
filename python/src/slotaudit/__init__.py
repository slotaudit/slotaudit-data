"""Load the rounds of a SlotAudit study and replay them as player sessions.

The data are the open round files of https://slotaudit.com/studies (CC BY 4.0):
every counted round of a study, played in the studio's official demo. Credit
SlotAudit and link the study page you used.

    >>> import slotaudit
    >>> rounds = slotaudit.load_rounds("big-bass-bonanza-50000-standard-spins", mode="standard")
    >>> round(slotaudit.return_percent(rounds), 2)
    91.05
    >>> round(slotaudit.middle_stretch(rounds, 100))
    74
"""
from .data import Round, data_location, load_rounds, modes, stated_rtp, studies, study_page
from .sessions import middle_stretch, quantile, return_percent, simulate_sessions, stretch_returns, to_dataframe

__all__ = [
    "Round", "data_location", "load_rounds", "modes", "stated_rtp", "studies", "study_page",
    "middle_stretch", "quantile", "return_percent", "simulate_sessions", "stretch_returns", "to_dataframe",
]
__version__ = "0.1.2"
