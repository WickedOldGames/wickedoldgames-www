---
title: "Compiling"
description: "Building Aces: Wind in the Wires from source."
weight: 50
---

Aces is built from Quetoo's source. Install the dependencies and build the libraries as Quetoo's
[compiling guide](/quetoo/docs/compiling/) describes, and then tell `configure` which product to build:

```bash
./configure --with-product=aces
make -j8
```

A tree builds one product. To build both Quetoo and Aces, check the source out twice. The source is on
[GitHub](https://github.com/jdolan/quetoo).
