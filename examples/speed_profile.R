# Fit an acceleration-speed profile to made-up training data.
# d: one row per best effort, speed v (m/s) and acceleration a (m/s2)
fit_profile <- function(d) {
  m  <- lm(a ~ v, data = d)
  A0 <- unname(coef(m)[1])          # acceleration at zero speed
  S0 <- -A0 / unname(coef(m)[2])    # speed where acceleration hits zero
  c(A0 = A0, S0 = S0, r2 = summary(m)$r.squared)
}

set.seed(1)
v <- runif(60, 2.5, 9)
d <- data.frame(v = v, a = 7.8 - 7.8 / 9.4 * v + rnorm(60, 0, 0.15))
print(round(fit_profile(d), 2))   # close to A0 7.8, S0 9.4
