.DEFAULT_GOAL := geos.js

# Read GEOS_VERSION from package.json
PACKAGE_JSON = package.json
GEOS_VERSION = $(shell node -e "console.log(require('./package.json').GEOS_VERSION)")

GEOS_URL = "http://download.osgeo.org/geos/geos-$(GEOS_VERSION).tar.bz2"

PWD = $(shell pwd)
SRC_DIR = build/native/src
SRC_DIR_FULL = $(PWD)/$(SRC_DIR)
# BITS=64 selects the 64-bit memory build (see the geos64.js target).
BITS ?= 32
# Keep artifacts of incompatible toolchains, exception models and pointer sizes apart.
BUILD_ID = $(EMCC_VERSION)-wasm-eh$(if $(filter 64,$(BITS)),-memory64)
ROOT_DIR = $(PWD)/build/native/usr-$(BUILD_ID)
DIST_DIR = $(PWD)/build/package
PREFIX = --prefix=$(ROOT_DIR)
PREFIX_CMAKE = "-DCMAKE_INSTALL_PREFIX=$(ROOT_DIR)"

ifeq ($(type), debug)
TYPE_FLAGS = -g4 -O0
else
TYPE_FLAGS = -O3
endif

# Use native WebAssembly exceptions. Emscripten's JavaScript-based exceptions
# (-fexceptions) route every call inside a C++ try/cleanup scope through JS.
# All objects and the final link must use the same exception model.
EH_FLAGS = -fwasm-exceptions -s SUPPORT_LONGJMP=wasm

# The JavaScript API limits memories to 4 GB with 32-bit and 16 GB with 64-bit pointers.
ifeq ($(BITS), 64)
MEMORY_FLAGS = -s MEMORY64=1
MAXIMUM_MEMORY = 16GB
else
MEMORY_FLAGS =
MAXIMUM_MEMORY = 4GB
endif

# EMCC_CFLAGS = $(TYPE_FLAGS) $(EH_FLAGS) -s ERROR_ON_UNDEFINED_SYMBOLS=0
EMCC_CFLAGS = $(TYPE_FLAGS) $(EH_FLAGS) $(MEMORY_FLAGS)
EMMAKE ?= EMCC_CFLAGS="$(EMCC_CFLAGS)" emmake
EMCMAKE ?= emcmake
EMCC ?= CFLAGS="$(EMCC_CFLAGS)" emcc
EMXX ?= CXXFLAGS="$(EMCC_CFLAGS)" em++
EMCC_VERSION := $(shell $(EMCC) --version | awk 'NR == 1 { for (i = 1; i <= NF; i++) if ($$i ~ /^[0-9]+\.[0-9]+\.[0-9]+/) { print $$i; exit } }')
EMCONFIGURE ?= CXXFLAGS="$(EMCC_CFLAGS)" CFLAGS="$(EMCC_CFLAGS)" emconfigure

GEOS_EMCC_FLAGS :=

ifeq ($(type), debug)
GEOS_EMCC_FLAGS += -gsource-map -fsanitize=address
else
# Link with -O2: Safari 26.0 fails to catch native exceptions in catch(...) with
# -O3 linked modules (https://bugs.webkit.org/show_bug.cgi?id=299629). Objects
# are still compiled with -O3.
GEOS_EMCC_FLAGS += -O2 --closure 1
endif

# GEOS_EMCC_FLAGS += -gsource-map -fsanitize=leak
# The 32-bit module is linked twice from the same objects:
# - geos.js embeds the binary. It is ~33% larger, but works in every environment
#   without configuration (default entry point).
# - slim/geos.js loads slim/geos.wasm, which can be streamed and cached on its own
#   ("geos-wasm/slim" entry point).
# The optional 64-bit module only exists as memory64/geos64.js with a separate
# geos64.wasm, so that it does not double the size of the default entry point.
GEOS_EMCC_FLAGS += -s ALLOW_TABLE_GROWTH=1
GEOS_EMCC_FLAGS += -s ERROR_ON_UNDEFINED_SYMBOLS=1 -s FORCE_FILESYSTEM=0
GEOS_EMCC_FLAGS += -s ALLOW_MEMORY_GROWTH=1 -s MAXIMUM_MEMORY=$(MAXIMUM_MEMORY)
GEOS_EMCC_FLAGS += $(EH_FLAGS) $(MEMORY_FLAGS)
GEOS_EMCC_FLAGS += -s NODEJS_CATCH_EXIT=0 -s NODEJS_CATCH_REJECTION=0
GEOS_EMCC_FLAGS += -s WASM=1 -s EXPORT_ES6=1 -s MODULARIZE=1 -s 'EXPORT_NAME="CModule"'

include GEOS_EMCC_FLAGS.mk

GEOS_EMCC_FLAGS += -s EXPORTED_RUNTIME_METHODS="[\
  'addFunction',\
  'removeFunction',\
  'setValue',\
  'getValue',\
  'ccall',\
  'cwrap',\
  'HEAP8',\
  'HEAPU8',\
  'HEAP32',\
  'HEAPU32',\
  'HEAPF32',\
  'HEAPF64',\
  'UTF8ToString',\
  'stringToUTF8',\
  'stackSave',\
  'stackRestore'\
]"
########
# GEOS #
########

GEOS_SRC = $(SRC_DIR)/geos-$(GEOS_VERSION)
GEOS_BUILD = $(GEOS_SRC)/build-$(BUILD_ID)
GEOS_DOCS_BUILD = $(GEOS_SRC)/docs-build
# Performance fixes that change no results. The stamp records that they are applied.
GEOS_PATCHES = $(wildcard $(PWD)/patches/*.patch)
GEOS_PATCHED = $(GEOS_SRC)/.patched

BATCH_SRC_DIR = src/native
BATCH_OBJ = $(PWD)/build/native/geos_wasm_batch-$(BUILD_ID).o

geos.js: $(DIST_DIR)/geos.js $(DIST_DIR)/slim/geos.js geos64.js

# All 64-bit objects need other flags, so build them with a separate make
.PHONY: geos64.js
geos64.js:
	$(MAKE) BITS=64 $(DIST_DIR)/memory64/geos64.js

geos: $(ROOT_DIR)/lib/libgeos.a

$(DIST_DIR)/geos.js: $(ROOT_DIR)/lib/libgeos.a $(BATCH_OBJ)
	mkdir -p $(DIST_DIR); \
	cd $(DIST_DIR); \
	EMCC_CORES=4 $(EMXX) $(BATCH_OBJ) $(ROOT_DIR)/lib/libgeos_c.a $(ROOT_DIR)/lib/libgeos.a \
		-o $@ $(GEOS_EMCC_FLAGS) -s SINGLE_FILE=1;

$(DIST_DIR)/slim/geos.js: $(ROOT_DIR)/lib/libgeos.a $(BATCH_OBJ)
	mkdir -p $(DIST_DIR)/slim; \
	cd $(DIST_DIR)/slim; \
	EMCC_CORES=4 $(EMXX) $(BATCH_OBJ) $(ROOT_DIR)/lib/libgeos_c.a $(ROOT_DIR)/lib/libgeos.a \
		-o $@ $(GEOS_EMCC_FLAGS);

$(DIST_DIR)/memory64/geos64.js: $(ROOT_DIR)/lib/libgeos.a $(BATCH_OBJ)
	mkdir -p $(DIST_DIR)/memory64; \
	cd $(DIST_DIR)/memory64; \
	EMCC_CORES=4 $(EMXX) $(BATCH_OBJ) $(ROOT_DIR)/lib/libgeos_c.a $(ROOT_DIR)/lib/libgeos.a \
		-o $@ $(GEOS_EMCC_FLAGS);

$(BATCH_OBJ): $(BATCH_SRC_DIR)/geos_wasm_batch.cpp $(BATCH_SRC_DIR)/geos_wasm_batch.h $(ROOT_DIR)/lib/libgeos.a
	mkdir -p $(dir $@); \
	$(EMXX) $(EMCC_CFLAGS) -std=c++17 -I$(ROOT_DIR)/include -c $< -o $@

$(ROOT_DIR)/lib/libgeos.a: $(GEOS_BUILD)/Makefile $(GEOS_PATCHED)
	cmake -S $(GEOS_SRC) -B $(GEOS_DOCS_BUILD) -DBUILD_DOCUMENTATION=YES -DBUILD_TESTING=OFF; \
	cmake --build $(GEOS_DOCS_BUILD) --target docs; \
	cd $(GEOS_BUILD); \
	$(EMMAKE) make -j4 install;

$(GEOS_PATCHED): $(GEOS_SRC)/CMakeLists.txt $(GEOS_PATCHES)
	cd $(GEOS_SRC) && for p in $(GEOS_PATCHES); do \
		patch -p1 -R -f -s --dry-run < $$p > /dev/null 2>&1 || patch -p1 < $$p || exit 1; \
	done
	touch $@

$(GEOS_BUILD)/Makefile: $(GEOS_SRC)/CMakeLists.txt
	rm -rf $(GEOS_BUILD) $(GEOS_SRC)/CMakeFiles $(ROOT_DIR)/lib/cmake; \
	rm -f $(GEOS_SRC)/CMakeCache.txt; \
	mkdir -p $(GEOS_BUILD); \
	cd $(GEOS_BUILD); \
	$(EMCMAKE) cmake -S .. -B . $(PREFIX_CMAKE) -DBUILD_SHARED_LIBS=OFF -DCMAKE_BUILD_TYPE=Release -DBUILD_TESTING=OFF \
        -DCMAKE_PREFIX_PATH=$(ROOT_DIR) -DCMAKE_FIND_ROOT_PATH=$(ROOT_DIR) \

$(GEOS_SRC)/CMakeLists.txt:
	mkdir -p $(SRC_DIR); \
	cd $(SRC_DIR); \
	echo "{}" > package.json; \
	wget -nc $(GEOS_URL); \
	tar -xf geos-$(GEOS_VERSION).tar.bz2;
