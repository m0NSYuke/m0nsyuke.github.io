# Understanding Deep Learning

> An ongoing set of essays and working notes on deep learning. I use this post to record how my intuition about neural network fundamentals, optimization dynamics, and generalization evolves through reading and experiments.

## Why do neural networks work — and why can they be trained?

When thinking about deep learning from first principles, one central question stands out immediately: **what are the underlying factors that make neural networks work and allow them to be trained effectively?**

On the surface, a deep neural network is a massive, highly non-convex function with millions or billions of parameters. Classical optimization theory would suggest such landscapes should be nearly impossible to solve reliably. In practice, however, training not only succeeds, it consistently finds solutions that generalize well. This does not come from a single trick, but from several structural factors working together.

### 1. Differentiability of the architecture

Neural network architectures are differentiable almost everywhere. In a high-dimensional parameter space, this provides an abundance of **local update directions**. Around the current parameters $\theta_t$, the gradient $\nabla_\theta \mathcal{L}(\theta_t)$ immediately points out the steepest direction of change, allowing optimization to leverage rich local directional information instead of searching blindly across an enormous space.

```figure
dl-differentiability
```

### 2. Overparameterization

Overparameterization gives the network a huge number of parameters. Rather than making optimization harder, those extra degrees of freedom reshape the geometry of the solution space: "good solutions" (solutions that actually work) are no longer isolated needles in a haystack. Instead, they expand into broad, connected low-loss regions, so many different initialization paths can reach a working solution.

```figure
dl-overparameterization
```

### 3. Mini-batch SGD

Stochastic gradient descent (SGD) over mini-batches injects just the right kind of **stochasticity** into optimization, leading to much stronger outcomes:

$$\theta_{t+1} = \theta_t - \eta\,\nabla_\theta \mathcal{L}_{\mathcal{B}_t}(\theta_t)$$

Consider saddle points and flat plateaus: at these locations, the true gradient—or even the gradient on a given mini-batch—can already be very small, causing deterministic updates to stall. Yet because different mini-batches $\mathcal{B}_t$ sample slightly different subsets of data, their gradients naturally fluctuate around the mean. Those mild perturbations from SGD break the stalemate and nudge parameters out of saddle points and flat regions so descent can continue.

```figure
dl-sgd-saddle
```

### 4. Intrinsic structure of real-world data

Real-world data is not scattered uniformly across its raw high-dimensional input space. Even though the ambient input dimension (such as every pixel of an image) is huge, meaningful examples concentrate tightly around **low-dimensional structural manifolds**. What the model actually needs to learn inside that high-dimensional space is this low-dimensional structure—meaning it never has to fit the entire ambient input space.

```figure
dl-data-manifold
```

### Summary: how these factors work together

| Key factor | Role in training | Geometric intuition |
| --- | --- | --- |
| Differentiable architecture | Supplies rich local update directions | Clear local descent cues at almost every point |
| Overparameterization | Keeps "good solutions" from being isolated points | Broad, connected low-loss regions in parameter space |
| Mini-batch SGD | Introduces mild perturbations via gradient variance | Helps parameters escape saddle points and flat plateaus |
| Structure of real data | Restricts learning to low-dimensional structure | Avoids fitting the entire high-dimensional input space |

Together, these factors combine to make neural network training genuinely work in practice.

---

*Living post · Future sections on training dynamics, representation learning, and generalization will be added over time.*
